// Meta Lead Ads webhook. Meta calls GET once to verify, then POSTs a lead id for every form submission.
import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { list } from '@/lib/db'
import { intake } from '@/lib/intake'

export const dynamic = 'force-dynamic'
const clip = (v, n) => String(v ?? '').trim().slice(0, n)

export async function GET(req) {
  const q = new URL(req.url).searchParams
  const token = process.env.META_VERIFY_TOKEN
  if (token && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === token) return new Response(q.get('hub.challenge') || '')
  return new Response('Forbidden', { status: 403 })
}

function signed(raw, header) {
  const secret = process.env.META_APP_SECRET
  if (!secret) return false
  const good = Buffer.from('sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex'))
  const got = Buffer.from(header || '')
  return got.length === good.length && crypto.timingSafeEqual(got, good)
}

// Form questions are free text, so match them by keyword.
function toLead(data) {
  const fields = (data.field_data || []).map(f => [String(f.name).toLowerCase(), clip(f.values?.[0], 300)])
  const get = re => fields.find(([k]) => re.test(k))?.[1] || ''
  return {
    name: clip(get(/full_?name|^name|first_name/), 100) || 'Meta lead',
    phone: clip(get(/phone|whatsapp|mobile/), 30), email: clip(get(/email/), 120),
    childAge: clip(get(/age/), 30), country: clip(get(/country/), 60), city: clip(get(/city/), 60),
    wantsCall: get(/call|counsel/), willInvest: get(/invest/),
    intent: clip(get(/interest|course|looking|program/), 80),
    message: clip(fields.filter(([k]) => !/name|phone|whatsapp|mobile|email/.test(k)).map(([k, v]) => `${k.replaceAll('_', ' ')}: ${v}`).join('\n'), 1000),
    src: 'meta', campaign: clip(data.campaign_name, 150), ad: clip(data.ad_name, 150), metaId: String(data.id),
  }
}

const busy = new Set() // Meta retries quickly; stop two deliveries of one lead overlapping.

export async function POST(req) {
  const raw = await req.text()
  if (!signed(raw, req.headers.get('x-hub-signature-256'))) return new Response('Forbidden', { status: 403 })
  let body
  try { body = JSON.parse(raw) } catch { return new Response('Bad request', { status: 400 }) }
  const ids = (body.entry || []).flatMap(e => e.changes || []).filter(c => c.field === 'leadgen').map(c => String(c.value?.leadgen_id || '')).filter(id => /^\d+$/.test(id))
  const graph = process.env.META_GRAPH_URL || 'https://graph.facebook.com'
  try {
    for (const id of ids) {
      if (busy.has(id)) continue
      busy.add(id)
      try {
        if ((await list('leads')).some(l => l.metaId === id)) continue
        const r = await fetch(`${graph}/${id}?fields=id,field_data,campaign_name,ad_name`, { headers: { Authorization: `Bearer ${process.env.META_PAGE_TOKEN}` }, signal: AbortSignal.timeout(10000) })
        if (!r.ok) throw new Error(`Graph API ${r.status}`)
        await intake(toLead(await r.json()))
      } finally { busy.delete(id) }
    }
  } catch (e) {
    console.error('[meta lead]', e.message)
    return new Response('Retry later', { status: 500 }) // Meta delivers again
  }
  return NextResponse.json({ ok: true })
}
