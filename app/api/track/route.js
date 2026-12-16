import { NextResponse } from 'next/server'
import { limited } from '@/lib/auth'
import { BOT, classify, clientIp, countryOf, deviceOf, record, visitorHash } from '@/lib/analytics'

export const dynamic = 'force-dynamic'
const clip = (v, n) => String(v ?? '').slice(0, n)
const done = () => new NextResponse(null, { status: 204 })

export async function POST(req) {
  const ua = req.headers.get('user-agent') || ''
  if (!ua || BOT.test(ua)) return done()
  if (limited('track:' + clientIp(req.headers), 120, 60 * 1000)) return done()
  const b = await req.json().catch(() => null)
  if (!b || typeof b.p !== 'string' || !b.p.startsWith('/')) return done()
  const p = clip(b.p.split('?')[0].split('#')[0], 200)
  if (/^\/(admin|api|_next)/.test(p)) return done()
  let refHost = ''
  try { if (b.r) refHost = new URL(String(b.r)).hostname } catch {}
  const own = (req.headers.get('host') || '').replace(/:\d+$/, '').replace(/^www\./, '')
  const { src, eng } = classify(refHost, clip(b.m, 30), own)
  const t = Date.now()
  await record({
    t, p, c: countryOf(req.headers), d: deviceOf(ua), v: visitorHash(req.headers, ua, new Date(t).toISOString().slice(0, 10)),
    ...(b.a && /^(demo_click|whatsapp_click|demo_booked|form_seen|form_start|form_attempt|form_fail)$/.test(b.a) ? { a: b.a } : {}),
    ...(b.n ? { n: 1 } : {}),
    ...(b.e ? { e: 1, s: src, ...(eng ? { eng } : {}), ...(refHost && src === 'referral' ? { r: refHost.replace(/^www\./, '') } : {}) } : {}),
  }).catch(() => {})
  return done()
}
