import { NextResponse } from 'next/server'
import { limited } from '@/lib/auth'
import { clientIp } from '@/lib/analytics'

export const dynamic = 'force-dynamic'
const URL_ = 'https://api.meettomanage.cloud/t/readingowl/api/store/discount-codes/check'

// Checks a promo code against a plan (it does not use the code up). Prices stay in INR; the page converts them.
export async function POST(req) {
  const ip = clientIp(req.headers) || 'local'
  if (limited('disc:' + ip, 12, 10 * 60 * 1000)) return NextResponse.json({ valid: false, message: 'Too many attempts. Please try again in a few minutes.' }, { status: 429 })
  const b = await req.json().catch(() => ({}))
  const code = String(b.code || '').trim().slice(0, 40)
  const planId = String(b.planId || '').trim().slice(0, 64)
  if (!code || !planId) return NextResponse.json({ valid: false, message: 'Please enter a discount code.' }, { status: 400 })
  try {
    const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, packagePlanId: planId }), cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (r.status === 429) return NextResponse.json({ valid: false, message: 'Too many attempts. Please try again shortly.' }, { status: 429 })
    const d = await r.json().catch(() => null)
    if (!d || typeof d.valid !== 'boolean') return NextResponse.json({ valid: false, message: 'We could not check that code right now. Please try again.' }, { status: 502 })
    return NextResponse.json({
      valid: d.valid, message: d.message || '', code: d.code || code,
      percentOff: d.percentOff ?? null, amountOff: d.amountOff ?? null,
      originalPrice: d.originalPrice, discountAmount: d.discountAmount, finalPrice: d.finalPrice,
    })
  } catch {
    return NextResponse.json({ valid: false, message: 'We could not check that code right now. Please try again.' }, { status: 502 })
  }
}
