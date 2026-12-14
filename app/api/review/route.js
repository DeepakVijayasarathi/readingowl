import { NextResponse } from 'next/server'
import { create } from '@/lib/db'
import { limited } from '@/lib/auth'
import { clientIp } from '@/lib/analytics'

export const dynamic = 'force-dynamic'
const clip = (v, n) => String(v ?? '').trim().slice(0, n)

// Parents submit a review here. It is saved UNPUBLISHED; you approve it in the admin (Client Reviews > Show on website).
export async function POST(req) {
  const ip = clientIp(req.headers) || 'local'
  if (limited('review:' + ip, 3, 30 * 60 * 1000)) return NextResponse.json({ error: 'Too many submissions. Please try later.' }, { status: 429 })
  const b = await req.json().catch(() => ({}))
  if (b.website) return NextResponse.json({ ok: true }) // honeypot
  const name = clip(b.name, 80), text = clip(b.text, 1200)
  const rating = Math.min(5, Math.max(1, parseInt(b.rating, 10) || 5))
  if (!name || text.length < 10) return NextResponse.json({ error: 'Please add your name and a short review.' }, { status: 400 })
  if (!b.consent) return NextResponse.json({ error: 'Please tick the box to let us show your review.' }, { status: 400 })
  await create('reviews', { name, location: clip(b.location, 80), rating, text, source: 'Direct', order: 99, published: false })
  return NextResponse.json({ ok: true })
}
