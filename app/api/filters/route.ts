import { NextRequest, NextResponse } from 'next/server'
import { query, queryOne } from '@/lib/db'
import type { SearchFilters } from '@/lib/types'

interface SavedFilterRow {
  id: number
  name: string
  filters: SearchFilters
  created_at: string
}

export async function GET() {
  try {
    const rows = await query<SavedFilterRow>(
      'SELECT id, name, filters, created_at FROM saved_filters ORDER BY created_at DESC'
    )
    return NextResponse.json({ filters: rows })
  } catch (error) {
    console.error('Get saved filters error:', error)
    return NextResponse.json({ error: 'Failed to fetch saved filters' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { name?: string; filters?: SearchFilters }
    const name = body.name?.trim()
    const filters = body.filters

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }
    if (!filters) {
      return NextResponse.json({ error: 'Filters are required' }, { status: 400 })
    }

    const row = await queryOne<SavedFilterRow>(
      'INSERT INTO saved_filters (name, filters) VALUES ($1, $2) RETURNING id, name, filters, created_at',
      [name, filters]
    )

    return NextResponse.json({ filter: row })
  } catch (error) {
    console.error('Save filter error:', error)
    return NextResponse.json({ error: 'Failed to save filter' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = (await request.json()) as { id?: number }
    const id = body.id
    if (!id) {
      return NextResponse.json({ error: 'Filter ID is required' }, { status: 400 })
    }

    await query('DELETE FROM saved_filters WHERE id = $1', [id])
    return NextResponse.json({ message: 'Filter deleted successfully' })
  } catch (error) {
    console.error('Delete filter error:', error)
    return NextResponse.json({ error: 'Failed to delete filter' }, { status: 500 })
  }
}

