import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { update, remove, COLLECTIONS } from '@/lib/db'
import { syncLeads } from '@/lib/googleSync'
import { SCHEMAS, LEAD_FIELDS, sanitize, missingRequired } from '@/lib/schema'

export const dynamic = 'force-dynamic'

export async function PUT(req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  const schema = params.collection === 'leads' ? { fields: LEAD_FIELDS } : SCHEMAS[params.collection]
  if (!schema) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const data = sanitize(schema.fields, await req.json().catch(() => ({})), params.collection === 'leads')
  const miss = missingRequired(schema.fields, data)
  if (miss.length) return NextResponse.json({ error: 'Required: ' + miss.join(', ') }, { status: 400 })
  const item = await update(params.collection, params.id, data)
  if (item && params.collection === 'leads' && !item.demo) syncLeads([item]).catch(e => console.error('[google sync]', e.message))
  return item ? NextResponse.json(item) : NextResponse.json({ error: 'Not found' }, { status: 404 })
}
export async function DELETE(_req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  if (!COLLECTIONS.includes(params.collection)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await remove(params.collection, params.id)
  return NextResponse.json({ ok: true })
}
