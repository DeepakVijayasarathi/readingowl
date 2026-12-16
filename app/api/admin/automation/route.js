import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { create } from '@/lib/db'
import { automate } from '@/lib/leadScore'
import { googleReady } from '@/lib/googleSync'

export const dynamic = 'force-dynamic'
const denied = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

// Says which integrations are configured. Never returns any secret value.
export async function GET() {
  if (!(await isAuthed())) return denied()
  const e = process.env
  return NextResponse.json({
    demo: e.DEMO_MODE === '1',
    meta: !!(e.META_VERIFY_TOKEN && e.META_APP_SECRET && e.META_PAGE_TOKEN),
    google: googleReady(),
    ai: !!e.HETZNER_AI_TOKEN,
    alerts: !!(e.LEAD_WEBHOOK_URL || (e.SMTP_HOST && e.SMTP_USER && e.SMTP_PASS)),
  })
}

// Demo mode only: a made-up Meta lead goes through the real qualifier. Nothing is sent to Meta, Google or anyone.
export async function POST() {
  if (!(await isAuthed())) return denied()
  if (process.env.DEMO_MODE !== '1') return NextResponse.json({ error: 'Demo mode is off.' }, { status: 403 })
  const pick = a => a[Math.floor(Math.random() * a.length)]
  const n = String(Math.floor(Math.random() * 90000) + 10000)
  const [intent, message] = pick([['phonics', 'My child cannot blend words yet.'], ['grammar', 'Needs help making sentences.'], ['phonics_and_grammar', 'Looking for reading and grammar classes.']])
  const first = pick(['Asha', 'Ravi', 'Neha', 'Imran', 'Divya', 'Sameer']), last = pick(['Menon', 'Iyer', 'Nair', 'Sharma', 'Reddy', 'Khan'])
  // Masked contacts look real but cannot reach a stranger.
  const lead = {
    demo: true, name: `${first} ${last}`,
    phone: `+91 98••• ••${n.slice(-3)}`, email: `${first.toLowerCase()}.${last[0].toLowerCase()}••@gmail.com`, childAge: pick(['5', '6', '7', '9', '13']), country: pick(['India', 'Singapore', 'Dubai / UAE']),
    wantsCall: pick(['yes', 'yes', 'no']), willInvest: pick(['yes', 'yes', 'need_more_information']), intent, message, src: 'meta', campaign: 'Phonics & Grammar',
  }
  // Score as if the number were complete; only the stored copy is masked.
  return NextResponse.json(await create('leads', { ...lead, ...automate({ ...lead, phone: '0000000000' }) }))
}
