import { NextResponse } from 'next/server'
import { create } from '@/lib/db'
import { limited } from '@/lib/auth'

export const dynamic = 'force-dynamic'
const clip = (v, n) => String(v ?? '').trim().slice(0, n)

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for') || 'local'
  if (limited('lead:' + ip, 5, 10 * 60 * 1000)) return NextResponse.json({ error: 'Too many requests. Please try later.' }, { status: 429 })
  const b = await req.json().catch(() => ({}))
  if (b.website) return NextResponse.json({ ok: true }) // honeypot
  const lead = { name: clip(b.name, 100), phone: clip(b.phone, 30), email: clip(b.email, 120), childAge: clip(b.childAge, 30), country: clip(b.country, 60), message: clip(b.message, 1000) }
  if (!lead.name || (!lead.phone && !lead.email)) return NextResponse.json({ error: 'Please add your name and a phone or email.' }, { status: 400 })
  await create('leads', lead)
  return NextResponse.json({ ok: true })
}
