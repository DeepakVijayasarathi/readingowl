import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { getSettings, saveSettings } from '@/lib/db'
import { SETTINGS_FIELDS, sanitize } from '@/lib/schema'

export const dynamic = 'force-dynamic'
const fields = SETTINGS_FIELDS.filter(f => f.k)

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  return NextResponse.json(await getSettings())
}
export async function PUT(req) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  const data = sanitize(fields, body, true)
  if (data.whatsapp) data.whatsapp = data.whatsapp.replace(/\D/g, '')
  return NextResponse.json(await saveSettings(data))
}
