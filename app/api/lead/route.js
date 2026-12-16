import { NextResponse } from 'next/server'
import { create, getSettings } from '@/lib/db'
import { limited } from '@/lib/auth'
import { classify, clientIp, countryOf } from '@/lib/analytics'
import { notifyLead } from '@/lib/notify'
import { SITE_URL } from '@/lib/format'

export const dynamic = 'force-dynamic'
const clip = (v, n) => String(v ?? '').trim().slice(0, n)
const path = v => (String(v || '').startsWith('/') ? clip(String(v).split('?')[0], 200) : '')

export async function POST(req) {
  const ip = clientIp(req.headers) || 'local'
  if (limited('lead:' + ip, 5, 10 * 60 * 1000)) return NextResponse.json({ error: 'Too many requests. Please try later.' }, { status: 429 })
  const b = await req.json().catch(() => ({}))
  if (b.website) return NextResponse.json({ ok: true }) // honeypot
  const lead = { name: clip(b.name, 100), phone: clip(b.phone, 30), email: clip(b.email, 120), childAge: clip(b.childAge, 30), country: clip(b.country, 60), message: clip(b.message, 1000), intent: clip(b.intent, 40) }
  if (!lead.name || (!lead.phone && !lead.email)) return NextResponse.json({ error: 'Please add your name and a phone or email.' }, { status: 400 })

  // Attribution: which page, which source, which country. No IP is stored.
  const own = (req.headers.get('host') || '').replace(/:\d+$/, '').replace(/^www\./, '')
  let refHost = ''
  try { if (b.ref) refHost = new URL(String(b.ref)).hostname } catch {}
  const { src, eng } = classify(refHost, clip(b.m, 30), own)
  const geo = countryOf(req.headers)
  Object.assign(lead, {
    page: path(b.page), landing: path(b.landing), src: b.landing || refHost ? src : 'direct', ...(eng ? { eng } : {}),
    ...(refHost && src === 'referral' ? { ref: refHost.replace(/^www\./, '') } : {}), ...(geo !== 'ZZ' ? { geo } : {}),
  })
  const saved = await create('leads', lead)
  const settings = await getSettings()
  let geoName = ''
  try { if (geo !== 'ZZ') geoName = new Intl.DisplayNames(['en'], { type: 'region' }).of(geo) } catch {}
  notifyLead({ ...lead, geoName }, settings, SITE_URL).catch(() => {})
  return NextResponse.json({ ok: true, id: saved.id })
}
