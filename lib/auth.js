import crypto from 'crypto'
import { cookies } from 'next/headers'

const NAME = 'ro_admin'
const secret = () => process.env.SESSION_SECRET || 'change-me-in-env'
const hmac = v => crypto.createHmac('sha256', secret()).update(v).digest('hex')
const sha = v => crypto.createHash('sha256').update(String(v)).digest()

export function checkPassword(pw) {
  const real = process.env.ADMIN_PASSWORD
  if (!real) return false
  return crypto.timingSafeEqual(sha(pw), sha(real))
}
export function sessionCookie() {
  const exp = String(Date.now() + 7 * 864e5)
  return { name: NAME, value: `${exp}.${hmac(exp)}`, options: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 86400 } }
}
export async function isAuthed() {
  const v = (await cookies()).get(NAME)?.value
  if (!v) return false
  const [exp, sig] = v.split('.')
  if (!exp || !sig || Number(exp) < Date.now()) return false
  const good = hmac(exp)
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))
}
export const COOKIE_NAME = NAME

// tiny in-memory rate limiter
const hits = new Map()
export function limited(key, max, windowMs) {
  const now = Date.now()
  const arr = (hits.get(key) || []).filter(t => now - t < windowMs)
  arr.push(now); hits.set(key, arr)
  return arr.length > max
}
