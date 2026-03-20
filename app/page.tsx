'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Nav } from '@/components/nav'
import { SearchFiltersComponent } from '@/components/search-filters'
import { SearchResults } from '@/components/search-results'
import { Toaster } from '@/components/ui/sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import type { SearchFilters, SearchResponse, Profile } from '@/lib/types'

interface SavedFilter {
  id: number
  name: string
  filters: SearchFilters
  created_at: string
}

export default function SearchPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSavingAllPages, setIsSavingAllPages] = useState(false)
  const [profiles, setProfiles] = useState<Record<string, Profile>>({})
  const [metadata, setMetadata] = useState<SearchResponse['metadata'] | null>(null)
  const [currentFilters, setCurrentFilters] = useState<SearchFilters>({ page: 1 })
  const [autoSave, setAutoSave] = useState(true)

  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([])
  const [selectedSavedFilterId, setSelectedSavedFilterId] = useState<string>('')
  const [savedFilterName, setSavedFilterName] = useState('')
  const [isSavingFilter, setIsSavingFilter] = useState(false)
  
  // Ref to track if we should auto-save (to avoid saving on initial render)
  const isFirstSearch = useRef(true)

  const loadSavedFilters = useCallback(async () => {
    try {
      const res = await fetch('/api/filters')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load saved filters')
      setSavedFilters((data.filters || []) as SavedFilter[])
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load saved filters')
    }
  }, [])

  useEffect(() => {
    loadSavedFilters()
  }, [loadSavedFilters])

  const saveLeads = useCallback(async (profilesToSave: Record<string, Profile>) => {
    if (Object.keys(profilesToSave).length === 0) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profiles: profilesToSave }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save leads')
      }

      toast.success(`Saved ${data.savedCount} leads (${data.skippedCount} duplicates skipped)`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save leads')
    } finally {
      setIsSaving(false)
    }
  }, [])

  const handleSearch = useCallback(async (filters: SearchFilters) => {
    setIsLoading(true)
    setCurrentFilters(filters)

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters),
      })

      const data: SearchResponse = await response.json()

      if (!response.ok) {
        throw new Error((data as unknown as { error: string }).error || 'Search failed')
      }

      setProfiles(data.profiles)
      setMetadata(data.metadata)

      // Auto-save if enabled and not the first search
      if (autoSave && !isFirstSearch.current && Object.keys(data.profiles).length > 0) {
        await saveLeads(data.profiles)
      }
      
      isFirstSearch.current = false
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Search failed')
      setProfiles({})
      setMetadata(null)
    } finally {
      setIsLoading(false)
    }
  }, [autoSave, saveLeads])

  const handlePageChange = useCallback((page: number) => {
    handleSearch({ ...currentFilters, page })
  }, [currentFilters, handleSearch])

  const handleManualSave = useCallback(() => {
    saveLeads(profiles)
  }, [profiles, saveLeads])

  const handleSaveAllPages = useCallback(async () => {
    if (!metadata) {
      toast.error('Run a search before saving all pages')
      return
    }

    const baseFilters: SearchFilters = { ...currentFilters }
    delete (baseFilters as any).page

    const totalPages = Math.ceil(metadata.total_results / metadata.page_size)
    if (totalPages <= 1) {
      toast.error('Only one page of results. Use Save Leads instead.')
      return
    }

    setIsSavingAllPages(true)
    let totalSaved = 0
    let totalSkipped = 0

    try {
      for (let page = 1; page <= totalPages; page++) {
        const filtersForPage: SearchFilters = { ...baseFilters, page }
        const searchRes = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(filtersForPage),
        })
        const searchData: SearchResponse = await searchRes.json()

        if (!searchRes.ok) {
          throw new Error(
            (searchData as unknown as { error?: string }).error ||
              `Search failed on page ${page}`
          )
        }

        const pageProfiles = searchData.profiles
        if (Object.keys(pageProfiles).length === 0) {
          continue
        }

        const saveRes = await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profiles: pageProfiles }),
        })
        const saveData = await saveRes.json()

        if (!saveRes.ok) {
          throw new Error(
            (saveData as { error?: string }).error ||
              `Failed to save leads on page ${page}`
          )
        }

        totalSaved += saveData.savedCount || 0
        totalSkipped += saveData.skippedCount || 0
      }

      toast.success(
        `Saved ${totalSaved} leads across all pages (${totalSkipped} duplicates skipped)`
      )
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to save all pages'
      )
    } finally {
      setIsSavingAllPages(false)
    }
  }, [currentFilters, metadata])

  const handleSaveFilter = useCallback(async () => {
    const name = savedFilterName.trim()
    if (!name) {
      toast.error('Please enter a filter name')
      return
    }

    setIsSavingFilter(true)
    try {
      const res = await fetch('/api/filters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, filters: currentFilters }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save filter')

      toast.success('Filter saved')
      setSavedFilterName('')
      await loadSavedFilters()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to save filter')
    } finally {
      setIsSavingFilter(false)
    }
  }, [currentFilters, loadSavedFilters, savedFilterName])

  const selectedPreset =
    selectedSavedFilterId
      ? savedFilters.find((f) => String(f.id) === selectedSavedFilterId)?.filters || null
      : null

  const handleApplySavedFilter = useCallback(async () => {
    if (!selectedPreset) return
    setCurrentFilters(selectedPreset)
    await handleSearch(selectedPreset)
  }, [handleSearch, selectedPreset])

  // When auto-save is toggled on and we have profiles, save them
  useEffect(() => {
    if (autoSave && Object.keys(profiles).length > 0 && !isFirstSearch.current) {
      saveLeads(profiles)
    }
  }, [autoSave])

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
          <aside>
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Saved Filters</Label>
                  <Select value={selectedSavedFilterId} onValueChange={setSelectedSavedFilterId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a saved filter" />
                    </SelectTrigger>
                    <SelectContent>
                      {savedFilters.length === 0 ? (
                        <SelectItem value="__none__" disabled>
                          No saved filters
                        </SelectItem>
                      ) : (
                        savedFilters.map((f) => (
                          <SelectItem key={f.id} value={String(f.id)}>
                            {f.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      className="flex-1"
                      disabled={!selectedPreset || isLoading}
                      onClick={handleApplySavedFilter}
                    >
                      Apply
                    </Button>
                    <Button type="button" variant="ghost" onClick={loadSavedFilters}>
                      Refresh
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Save current filters</Label>
                    <div className="flex gap-2">
                      <Input
                        value={savedFilterName}
                        onChange={(e) => setSavedFilterName(e.target.value)}
                        placeholder="e.g. Sydney - VP Engineering"
                      />
                      <Button type="button" onClick={handleSaveFilter} disabled={isSavingFilter}>
                        {isSavingFilter ? 'Saving…' : 'Save'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <SearchFiltersComponent
                onSearch={handleSearch}
                isLoading={isLoading}
                filters={currentFilters}
                onFiltersChange={setCurrentFilters}
              />
            </div>
          </aside>
          <section>
            {Object.keys(profiles).length > 0 || metadata ? (
              <SearchResults
                profiles={profiles}
                metadata={metadata}
                onPageChange={handlePageChange}
                onSave={handleManualSave}
                onSaveAllPages={handleSaveAllPages}
                isSaving={isSaving}
                isSavingAllPages={isSavingAllPages}
                autoSave={autoSave}
                onAutoSaveChange={setAutoSave}
              />
            ) : (
              <div className="flex h-[400px] items-center justify-center rounded-lg border border-dashed border-border">
                <p className="text-muted-foreground">
                  Configure your filters and click Search to find leads
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
      <Toaster />
    </div>
  )
}
