import { NextRequest, NextResponse } from 'next/server'
import type { SearchFilters } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const filters: SearchFilters = await request.json()
    
    const apiToken = process.env.CONTACTOUT_API_TOKEN
    if (!apiToken) {
      return NextResponse.json(
        { error: 'API token not configured' },
        { status: 500 }
      )
    }

    // Build the request body, only including non-empty values
    const requestBody: Record<string, unknown> = {
      page: filters.page || 1,
    }

    if (filters.name) requestBody.name = filters.name
    if (filters.job_title?.length) requestBody.job_title = filters.job_title
    if (filters.exclude_job_titles?.length) requestBody.exclude_job_titles = filters.exclude_job_titles
    if (filters.current_titles_only !== undefined) requestBody.current_titles_only = filters.current_titles_only
    if (filters.include_related_job_titles !== undefined) requestBody.include_related_job_titles = filters.include_related_job_titles
    if (filters.job_function?.length) requestBody.job_function = filters.job_function
    if (filters.seniority?.length) requestBody.seniority = filters.seniority
    if (filters.skills?.length) requestBody.skills = filters.skills
    if (filters.location?.length) requestBody.location = filters.location
    if (filters.location_radius) requestBody.location_radius = filters.location_radius
    if (filters.current_work_location?.length) requestBody.current_work_location = filters.current_work_location
    if (filters.past_work_location?.length) requestBody.past_work_location = filters.past_work_location
    if (filters.company?.length) requestBody.company = filters.company
    if (filters.company_filter) requestBody.company_filter = filters.company_filter
    if (filters.exclude_companies?.length) requestBody.exclude_companies = filters.exclude_companies
    if (filters.match_experience) requestBody.match_experience = filters.match_experience
    if (filters.domain?.length) requestBody.domain = filters.domain
    if (filters.industry?.length) requestBody.industry = filters.industry
    if (filters.keyword) requestBody.keyword = filters.keyword
    if (filters.company_size?.length) requestBody.company_size = filters.company_size
    if (filters.years_of_experience?.length) requestBody.years_of_experience = filters.years_of_experience
    if (filters.years_in_current_role?.length) requestBody.years_in_current_role = filters.years_in_current_role
    if (filters.current_company_only !== undefined) requestBody.current_company_only = filters.current_company_only
    if (filters.data_types?.length) requestBody.data_types = filters.data_types
    if (filters.reveal_info !== undefined) requestBody.reveal_info = filters.reveal_info
    if (filters.detailed_experience !== undefined) requestBody.detailed_experience = filters.detailed_experience
    if (filters.detailed_education !== undefined) requestBody.detailed_education = filters.detailed_education

    const response = await fetch('https://api.contactout.com/v1/people/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'token': apiToken,
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        { error: `API error: ${response.status} - ${errorText}` },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Search API error:', error)
    return NextResponse.json(
      { error: 'Failed to search profiles' },
      { status: 500 }
    )
  }
}
