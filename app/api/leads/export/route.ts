import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db'

interface LeadRow {
  full_name: string
  company_name: string | null
  company_domain: string | null
  personal_emails: string[] | null
  work_emails: string[] | null
  title: string | null
}

export async function GET(_request: NextRequest) {
  try {
    const rows = await query<LeadRow>(
      `SELECT full_name, company_name, company_domain, personal_emails, work_emails, title
       FROM leads
       ORDER BY created_at DESC`
    )

    const header = [
      'First Name',
      'Second Name',
      'Email',
      'Company Name',
      'Company Website',
      'Title',
    ]

    const lines: string[] = []
    lines.push(header.join(','))

    for (const row of rows) {
      const emails: string[] = [
        ...(Array.isArray(row.work_emails) ? row.work_emails : []),
        ...(Array.isArray(row.personal_emails) ? row.personal_emails : []),
      ]
      const email = emails[0]
      if (!email) {
        continue
      }

      const nameParts = (row.full_name || '').trim().split(/\s+/)
      const firstName = nameParts[0] || ''
      const secondName = nameParts.slice(1).join(' ') || ''

      const companyWebsite = row.company_domain
        ? `https://${row.company_domain}`
        : ''

      const cells = [
        firstName,
        secondName,
        email,
        row.company_name || '',
        companyWebsite,
        row.title || '',
      ]

      const escaped = cells.map((value) => {
        const v = value.replace(/"/g, '""')
        return /[",\n]/.test(v) ? `"${v}"` : v
      })

      lines.push(escaped.join(','))
    }

    const csv = lines.join('\n')

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="leads.csv"',
      },
    })
  } catch (error) {
    console.error('Export leads error:', error)
    return NextResponse.json(
      { error: 'Failed to export leads' },
      { status: 500 }
    )
  }
}

