import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { list, update, remove, COLLECTIONS } from '@/lib/db'
import { SCHEMAS, LEAD_FIELDS, sanitize, missingRequired, fieldErrors, errorMessage } from '@/lib/schema'

export const dynamic = 'force-dynamic'

export async function PUT(req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  const schema = params.collection === 'leads' ? { fields: LEAD_FIELDS } : SCHEMAS[params.collection]
  if (!schema) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const bodyOf = req.json().catch(() => ({}))
  const data = sanitize(schema.fields, (await bodyOf) || {}, params.collection === 'leads')
  const miss = missingRequired(schema.fields, data)
  if (miss.length) return NextResponse.json({ error: 'Required: ' + miss.join(', '), fields: fieldErrors(schema.fields, data) }, { status: 400 })
  const errs = params.collection === 'leads' ? {} : fieldErrors(schema.fields, data)
  if (Object.keys(errs).length) return NextResponse.json({ error: errorMessage(errs), fields: errs }, { status: 400 })
  if (params.collection === 'leads') {
    // CRM extras: tags + an append-only activity timeline (server-stamped, sanitised).
    const body = (await bodyOf) || {}
    const prev = (await list('leads')).find(x => x.id === params.id)
    if (!prev) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    const clean = v => String(v ?? '').trim().slice(0, 2000)
    const at = new Date().toISOString()
    const add = []
    if (body.tags !== undefined) {
      const arr = Array.isArray(body.tags) ? body.tags : String(body.tags || '').split(',')
      data.tags = [...new Set(arr.map(t => String(t).trim().replace(/\s+/g, ' ').slice(0, 30)).filter(Boolean))].slice(0, 20)
    }
    if (data.status && data.status !== (prev.status || 'new')) add.push({ at, type: 'status', text: `Status changed: ${prev.status || 'new'} → ${data.status}` })
    if (data.followUp !== undefined && data.followUp !== (prev.followUp || '')) add.push({ at, type: 'followup', text: data.followUp ? `Follow-up set for ${data.followUp}` : 'Follow-up cleared' })
    if (typeof body.addNote === 'string' && clean(body.addNote)) add.push({ at, type: 'note', text: clean(body.addNote) })
    if (add.length) data.activity = [...(Array.isArray(prev.activity) ? prev.activity : []), ...add].slice(-500)
  }
  const item = await update(params.collection, params.id, data)
  return item ? NextResponse.json(item) : NextResponse.json({ error: 'Not found' }, { status: 404 })
}
export async function DELETE(_req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  if (!COLLECTIONS.includes(params.collection)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await remove(params.collection, params.id)
  return NextResponse.json({ ok: true })
}
