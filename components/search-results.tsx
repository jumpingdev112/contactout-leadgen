'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Save, Mail, Phone, Building2 } from 'lucide-react'
import type { Profile } from '@/lib/types'

interface SearchResultsProps {
  profiles: Record<string, Profile>
  metadata: {
    page: number
    page_size: number
    total_results: number
  } | null
  onPageChange: (page: number) => void
  onSave: () => void
  onSaveAllPages: () => void
  isSaving: boolean
  isSavingAllPages: boolean
  autoSave: boolean
  onAutoSaveChange: (enabled: boolean) => void
}

export function SearchResults({
  profiles,
  metadata,
  onPageChange,
  onSave,
  isSaving,
  onSaveAllPages,
  isSavingAllPages,
  autoSave,
  onAutoSaveChange,
}: SearchResultsProps) {
  const profileEntries = Object.entries(profiles)
  const totalPages = metadata ? Math.ceil(metadata.total_results / metadata.page_size) : 0

  const renderPagination = () => {
    if (!metadata || totalPages <= 1) return null

    const currentPage = metadata.page
    const pages: (number | 'ellipsis')[] = []

    // Always show first page
    pages.push(1)

    // Show ellipsis if needed
    if (currentPage > 3) {
      pages.push('ellipsis')
    }

    // Show pages around current
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      if (!pages.includes(i)) {
        pages.push(i)
      }
    }

    // Show ellipsis if needed
    if (currentPage < totalPages - 2) {
      pages.push('ellipsis')
    }

    // Always show last page
    if (totalPages > 1 && !pages.includes(totalPages)) {
      pages.push(totalPages)
    }

    return (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
              className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
          {pages.map((page, index) =>
            page === 'ellipsis' ? (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={page}>
                <PaginationLink
                  onClick={() => onPageChange(page)}
                  isActive={page === currentPage}
                  className="cursor-pointer"
                >
                  {page}
                </PaginationLink>
              </PaginationItem>
            )
          )}
          <PaginationItem>
            <PaginationNext
              onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
              className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
  }

  if (profileEntries.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">No results found. Try adjusting your filters.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg">Search Results</CardTitle>
            {metadata && (
              <p className="mt-1 text-sm text-muted-foreground">
                Showing {profileEntries.length} of {metadata.total_results} results
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="auto-save"
                checked={autoSave}
                onCheckedChange={onAutoSaveChange}
              />
              <Label htmlFor="auto-save" className="text-sm">Auto Save</Label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={onSave} disabled={isSaving || isSavingAllPages}>
              {isSaving ? (
                <Spinner className="mr-2 h-4 w-4" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isSaving ? 'Saving...' : 'Save Leads'}
              </Button>
              <Button
                variant="outline"
                onClick={onSaveAllPages}
                disabled={!metadata || isSavingAllPages || isSaving}
              >
                {isSavingAllPages ? (
                  <Spinner className="mr-2 h-4 w-4" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {isSavingAllPages ? 'Saving all pages...' : 'Save All Pages'}
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Profile</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Contact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profileEntries.map(([linkedinUrl, profile]) => (
                <TableRow key={linkedinUrl}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={profile.profile_picture_url} alt={profile.full_name} />
                        <AvatarFallback>
                          {profile.full_name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <a
                          href={linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium hover:underline"
                        >
                          {profile.full_name}
                        </a>
                        {profile.seniority && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            {profile.seniority}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[200px]">
                      <p className="truncate font-medium">{profile.title || '-'}</p>
                      {profile.job_function && (
                        <p className="truncate text-sm text-muted-foreground">{profile.job_function}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {profile.company ? (
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{profile.company.name}</p>
                          {profile.company.industry && (
                            <p className="text-sm text-muted-foreground">{profile.company.industry}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p>{profile.location || '-'}</p>
                      {profile.country && profile.location !== profile.country && (
                        <p className="text-sm text-muted-foreground">{profile.country}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      {profile.contact_info?.emails?.length ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="truncate max-w-[150px]">{profile.contact_info.emails[0]}</span>
                          {profile.contact_info.emails.length > 1 && (
                            <Badge variant="outline" className="text-xs">
                              +{profile.contact_info.emails.length - 1}
                            </Badge>
                          )}
                        </div>
                      ) : null}
                      {profile.contact_info?.phones?.length ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span>{profile.contact_info.phones[0]}</span>
                        </div>
                      ) : null}
                      {!profile.contact_info?.emails?.length && !profile.contact_info?.phones?.length && (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4">{renderPagination()}</div>
      </CardContent>
    </Card>
  )
}
