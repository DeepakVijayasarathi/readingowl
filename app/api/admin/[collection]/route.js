import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { list, create, COLLECTIONS } from '@/lib/db'
import { SCHEMAS, sanitize, missingRequired, fieldErrors, errorMessage } from '@/lib/schema'

export const dynamic = 'force-dynamic'

export async function GET(_req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  if (!COLLECTIONS.includes(params.collection)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(await list(params.collection))
}
export async function POST(req, { params }) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  params = await params
  const schema = SCHEMAS[params.collection]
  if (!schema) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const data = sanitize(schema.fields, await req.json().catch(() => ({})))
  const miss = missingRequired(schema.fields, data)
  if (miss.length) return NextResponse.json({ error: 'Required: ' + miss.join(', '), fields: fieldErrors(schema.fields, data) }, { status: 400 })
  const errs = params.collection === 'leads' ? {} : fieldErrors(schema.fields, data)
  if (Object.keys(errs).length) return NextResponse.json({ error: errorMessage(errs), fields: errs }, { status: 400 })
  return NextResponse.json(await create(params.collection, data))
}
