import { NextResponse } from 'next/server'
import { checkPassword, sessionCookie, limited } from '@/lib/auth'
import { logActivity } from '@/lib/activity'

export const dynamic = 'force-dynamic'

export async function POST(req) {
  const ip = req.headers.get('x-forwarded-for') || 'local'
  if (limited('login:' + ip, 8, 15 * 60 * 1000)) return NextResponse.json({ error: 'Too many attempts. Try again later.' }, { status: 429 })
  const { password } = await req.json().catch(() => ({}))
  if (!password || !checkPassword(password)) { await logActivity('login', 'Failed admin login attempt'); return NextResponse.json({ error: 'Wrong password' }, { status: 401 }) }
  await logActivity('login', 'Admin signed in')
  const c = sessionCookie()
  const res = NextResponse.json({ ok: true })
  res.cookies.set(c.name, c.value, c.options)
  return res
}
