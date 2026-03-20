import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'
import type { Profile } from '@/lib/types'

interface Lead {
  id: number
  linkedin_url: string
  li_vanity: string
  full_name: string
  title: string
  headline: string
  company_name: string
  company_domain: string
  company_industry: string
  company_size: number
  location: string
  country: string
  industry: string
  skills: string[]
  summary: string
  job_function: string
  seniority: string
  work_status: string
  profile_picture_url: string
  personal_emails: string[]
  work_emails: string[]
  phones: string[]
  created_at: string
}

interface CountResult {
  total: string
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '25')
    const offset = (page - 1) * limit

    const leads = await query<Lead>(
      `SELECT * FROM leads ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      [limit, offset]
    )

    const countResult = await queryOne<CountResult>(
      'SELECT COUNT(*) as total FROM leads'
    )
    const total = parseInt(countResult?.total || '0')

    return NextResponse.json({
      leads,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get leads error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { profiles } = await request.json() as { profiles: Record<string, Profile> }
    
    if (!profiles || Object.keys(profiles).length === 0) {
      return NextResponse.json(
        { error: 'No profiles provided' },
        { status: 400 }
      )
    }

    let savedCount = 0
    let skippedCount = 0

    for (const [linkedinUrl, profile] of Object.entries(profiles)) {
      // Check if lead already exists
      const existing = await queryOne<{ id: number }>(
        'SELECT id FROM leads WHERE linkedin_url = $1',
        [linkedinUrl]
      )

      if (existing) {
        skippedCount++
        continue
      }

      // Insert new lead
      await query(
        `INSERT INTO leads (
          linkedin_url,
          li_vanity,
          full_name,
          title,
          headline,
          company_name,
          company_domain,
          company_industry,
          company_size,
          location,
          country,
          industry,
          skills,
          summary,
          job_function,
          seniority,
          work_status,
          profile_picture_url,
          personal_emails,
          work_emails,
          phones
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
        [
          linkedinUrl,
          profile.li_vanity,
          profile.full_name,
          profile.title || null,
          profile.headline || null,
          profile.company?.name || null,
          profile.company?.domain || null,
          profile.company?.industry || null,
          profile.company?.size || null,
          profile.location || null,
          profile.country || null,
          profile.industry || null,
          JSON.stringify(profile.skills || []),
          profile.summary || null,
          profile.job_function || null,
          profile.seniority || null,
          profile.work_status || null,
          profile.profile_picture_url || null,
          JSON.stringify(profile.contact_info?.personal_emails || []),
          JSON.stringify(profile.contact_info?.work_emails || []),
          JSON.stringify(profile.contact_info?.phones || []),
        ]
      )
      savedCount++
    }

    return NextResponse.json({
      message: 'Leads saved successfully',
      savedCount,
      skippedCount,
    })
  } catch (error) {
    console.error('Save leads error:', error)
    return NextResponse.json(
      { error: 'Failed to save leads' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json()
    
    if (!id) {
      return NextResponse.json(
        { error: 'Lead ID is required' },
        { status: 400 }
      )
    }

    await query('DELETE FROM leads WHERE id = $1', [id])

    return NextResponse.json({ message: 'Lead deleted successfully' })
  } catch (error) {
    console.error('Delete lead error:', error)
    return NextResponse.json(
      { error: 'Failed to delete lead' },
      { status: 500 }
    )
  }
}
