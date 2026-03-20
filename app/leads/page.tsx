'use client'

import { useEffect, useCallback } from 'react'
import useSWR from 'swr'
import { Nav } from '@/components/nav'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import { Mail, Phone, Building2, RefreshCw, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Lead } from '@/lib/types'

interface LeadsResponse {
  leads: Lead[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export default function LeadsPage() {
  const { data, error, isLoading, mutate } = useSWR<LeadsResponse>(
    '/api/leads?page=1&limit=25',
    fetcher
  )

  const handlePageChange = useCallback((page: number) => {
    mutate(
      fetch(`/api/leads?page=${page}&limit=25`).then((res) => res.json()),
      { revalidate: false }
    )
  }, [mutate])

  const handleExport = useCallback(() => {
    const url = '/api/leads/export'
    if (typeof window !== 'undefined') {
      window.location.href = url
    }
  }, [])

  const renderPagination = () => {
    if (!data?.pagination || data.pagination.totalPages <= 1) return null

    const { page: currentPage, totalPages } = data.pagination
    const pages: (number | 'ellipsis')[] = []

    pages.push(1)

    if (currentPage > 3) {
      pages.push('ellipsis')
    }

    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      if (!pages.includes(i)) {
        pages.push(i)
      }
    }

    if (currentPage < totalPages - 2) {
      pages.push('ellipsis')
    }

    if (totalPages > 1 && !pages.includes(totalPages)) {
      pages.push(totalPages)
    }

    return (
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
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
                  onClick={() => handlePageChange(page)}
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
              onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
              className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <main className="mx-auto max-w-7xl px-4 py-6">
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <p className="text-destructive">Failed to load leads. Please try again.</p>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Saved Leads</CardTitle>
                {data?.pagination && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {data.pagination.total} total leads
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => mutate()}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </Button>
                <Button variant="outline" size="sm" onClick={handleExport}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Spinner className="h-8 w-8" />
              </div>
            ) : !data?.leads?.length ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">No leads saved yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Search for profiles and save them to see them here.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px]">Profile</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Saved</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.leads.map((lead) => (
                        <TableRow key={lead.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={lead.profile_picture_url || undefined} alt={lead.full_name} />
                                <AvatarFallback>
                                  {lead.full_name
                                    .split(' ')
                                    .map((n) => n[0])
                                    .join('')
                                    .slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <a
                                  href={lead.linkedin_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium hover:underline"
                                >
                                  {lead.full_name}
                                </a>
                                {lead.seniority && (
                                  <Badge variant="secondary" className="ml-2 text-xs">
                                    {lead.seniority}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-[200px]">
                              <p className="truncate font-medium">{lead.title || '-'}</p>
                              {lead.job_function && (
                                <p className="truncate text-sm text-muted-foreground">{lead.job_function}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {lead.company_name ? (
                              <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <p className="font-medium">{lead.company_name}</p>
                                  {lead.company_industry && (
                                    <p className="text-sm text-muted-foreground">{lead.company_industry}</p>
                                  )}
                                </div>
                              </div>
                            ) : (
                              '-'
                            )}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p>{lead.location || '-'}</p>
                              {lead.country && lead.location !== lead.country && (
                                <p className="text-sm text-muted-foreground">{lead.country}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {lead.personal_emails?.length || lead.work_emails?.length ? (
                                <div className="flex items-center gap-1 text-sm">
                                  <Mail className="h-3 w-3 text-muted-foreground" />
                                  <span className="truncate max-w-[150px]">
                                    {lead.work_emails?.[0] || lead.personal_emails?.[0]}
                                  </span>
                                  {(lead.personal_emails?.length || 0) + (lead.work_emails?.length || 0) > 1 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{(lead.personal_emails?.length || 0) + (lead.work_emails?.length || 0) - 1}
                                    </Badge>
                                  )}
                                </div>
                              ) : null}
                              {lead.phones?.length ? (
                                <div className="flex items-center gap-1 text-sm">
                                  <Phone className="h-3 w-3 text-muted-foreground" />
                                  <span>{lead.phones[0]}</span>
                                </div>
                              ) : null}
                              {!lead.personal_emails?.length && !lead.work_emails?.length && !lead.phones?.length && (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm text-muted-foreground">
                              {new Date(lead.created_at).toLocaleDateString()}
                            </p>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-4">{renderPagination()}</div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
