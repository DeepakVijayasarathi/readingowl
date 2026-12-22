import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { bulk } from '@/lib/db'
import { SCHEMAS } from '@/lib/schema'

export const dynamic = 'force-dynamic'

// POST { action: 'reorder' | 'publish' | 'unpublish' | 'delete', ids: [id, ...] }
export async function POST(req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  const schema = SCHEMAS[params.collection]
  if (!schema) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const body = await req.json().catch(() => ({}))
  const ids = Array.isArray(body.ids) ? [...new Set(body.ids.filter(i => typeof i === 'string').slice(0, 1000))] : []
  const action = String(body.action || '')
  if (!['reorder', 'publish', 'unpublish', 'delete'].includes(action)) return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  if ((action === 'publish' || action === 'unpublish') && !schema.fields.some(f => f.k === 'published')) return NextResponse.json({ error: 'Not supported' }, { status: 400 })
  if (!ids.length) return NextResponse.json({ error: 'No items selected' }, { status: 400 })
  const r = await bulk(params.collection, action, ids)
  return NextResponse.json(r)
}
