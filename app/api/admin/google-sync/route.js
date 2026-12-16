import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { list } from '@/lib/db'
import { googleReady, syncLeads } from '@/lib/googleSync'

export const dynamic = 'force-dynamic'

export async function POST() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (!googleReady() && process.env.DEMO_MODE === '1') return NextResponse.json({ count: (await list('leads')).length, simulated: true })
  if (!googleReady()) return NextResponse.json({ error: 'Google Sheet is not set up. Add GOOGLE_SHEET_WEBHOOK_URL and GOOGLE_SHEET_SECRET to .env.local.' }, { status: 400 })
  const leads = (await list('leads')).filter(l => !l.demo)
  try { await syncLeads(leads) } catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }) }
  return NextResponse.json({ count: leads.length })
}
