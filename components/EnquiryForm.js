'use client'
import { useEffect, useRef, useState } from 'react'
import Icon from '@/components/Icon'

function entry() {
  let e = {}
  try { e = JSON.parse(sessionStorage.getItem('ro_entry') || '{}') } catch {}
  return { page: location.pathname, landing: e.landing || '', ref: e.ref || '', m: e.m || '' }
}

// Anonymous form-health counters for the admin dashboard. Same opt-outs as page tracking.
function count(a) {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
  navigator.sendBeacon?.('/api/track', new Blob([JSON.stringify({ p: location.pathname, a })], { type: 'application/json' }))
}

export default function EnquiryForm({ waBase, cta, defaultCountry = '', intent = 'general' }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', childAge: '', country: defaultCountry, message: '', website: '' })
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const seen = useRef(false), started = useRef(false)
  useEffect(() => { if (!seen.current) { seen.current = true; count('form_seen') } }, [])
  const start = () => { if (!started.current) { started.current = true; count('form_start') } }

  async function submit(e) {
    e.preventDefault()
    if (!f.phone.trim() && !f.email.trim()) { setErr('Please add a phone number or email so we can reply.'); return }
    setState('sending'); setErr('')
    count('form_attempt')
    const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, intent, ...entry() }) }).catch(() => ({ ok: false, json: async () => ({ error: 'Network error. Please try again.' }) }))
    const d = await r.json().catch(() => ({}))
    if (r.ok) setState('done'); else { count('form_fail'); setState('idle'); setErr(d.error || 'Something went wrong.') }
  }
  const text = `Hi Reading Owl! I'm ${f.name || 'a parent'}${f.childAge ? `, my child is ${f.childAge}` : ''}${f.country ? ` (from ${f.country})` : ''}. I would like to know more about your phonics classes.`

  if (state === 'done') return (
    <div className="form done">
      <div className="ok-ico"><Icon name="check" size={36} /></div>
      <h3>Thank you, {f.name}!</h3>
      <p>We have received your message and will get back to you soon. For a faster reply, message us on WhatsApp.</p>
      <a className="btn" href={`${waBase}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer"><Icon name="message" size={18} /> {cta}</a>
    </div>
  )
  return (
    <form className="form lead-form" onSubmit={submit} onFocus={start}>
      <div className="lead-form-head"><b>Get a free demo recommendation</b><span>Tell us where to reach you. No payment needed.</span></div>
      <input name="name" autoComplete="name" aria-label="Parent name" placeholder="Parent name *" value={f.name} onChange={set('name')} required maxLength={100} />
      <div className="two">
        <input name="phone" autoComplete="tel" aria-label="Phone or WhatsApp number" placeholder="Phone / WhatsApp" value={f.phone} onChange={set('phone')} maxLength={30} inputMode="tel" />
        <input name="email" autoComplete="email" aria-label="Email" placeholder="Email" type="email" value={f.email} onChange={set('email')} maxLength={120} />
      </div>
      <input name="childAge" aria-label="Child's age" placeholder="Child's age (optional)" value={f.childAge} onChange={set('childAge')} maxLength={30} />
      <details className="lead-more"><summary>Add country or a message (optional)</summary>
        <input name="country" autoComplete="country-name" aria-label="Country" placeholder="Country" value={f.country} onChange={set('country')} maxLength={60} />
        <textarea name="message" aria-label="Message" placeholder="What would you like help with?" rows={2} value={f.message} onChange={set('message')} maxLength={1000} />
      </details>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
      {err && <p className="err">{err}</p>}
      <button className="btn lead-submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Request my free demo'}</button>
      <small className="privacy-note"><Icon name="shield" size={14} /> Add a phone number or email. We only use it to reply.</small>
    </form>
  )
}
