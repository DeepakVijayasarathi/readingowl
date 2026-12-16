import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { create, list } from '@/lib/db'
import { automate } from '@/lib/leadScore'
import { syncLeads } from '@/lib/googleSync'

export const dynamic = 'force-dynamic'
const clip = (v, n) => String(v ?? '').trim().slice(0, n)

// A parent who messaged on WhatsApp directly, typed in by the admin. No new-lead alert: the admin is the one adding it.
export async function POST(req) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const b = await req.json().catch(() => ({}))
  const lead = {
    name: clip(b.name, 100), phone: clip(b.phone, 30), childAge: clip(b.childAge, 30), country: clip(b.country, 60), message: clip(b.message, 1000),
    intent: ['phonics', 'grammar', 'phonics_and_grammar'].includes(b.intent) ? b.intent : '', wantsCall: b.wantsCall ? 'yes' : '', src: 'whatsapp',
  }
  const digits = lead.phone.replace(/\D/g, '')
  if (!lead.name || digits.length < 10) return NextResponse.json({ error: 'Add the name and the full number with country code.' }, { status: 400 })
  const same = (await list('leads')).find(l => String(l.phone || '').replace(/\D/g, '').slice(-10) === digits.slice(-10))
  if (same) return NextResponse.json({ error: `This number is already in your list, as ${same.name}.` }, { status: 409 })
  const scored = automate(lead)
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.followUp)) scored.followUp = b.followUp
  const saved = await create('leads', { ...lead, ...scored })
  syncLeads([saved]).catch(e => console.error('[google sync]', e.message))
  return NextResponse.json(saved)
}
