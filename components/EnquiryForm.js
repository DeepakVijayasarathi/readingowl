'use client'
import { useState } from 'react'
import Icon from '@/components/Icon'

function entry() {
  let e = {}
  try { e = JSON.parse(sessionStorage.getItem('ro_entry') || '{}') } catch {}
  return { page: location.pathname, landing: e.landing || '', ref: e.ref || '', m: e.m || '' }
}

export default function EnquiryForm({ waBase, cta, defaultCountry = '' }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', childAge: '', country: defaultCountry, message: '', website: '' })
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')
  const set = k => e => setF({ ...f, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setState('sending'); setErr('')
    const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, ...entry() }) })
    const d = await r.json().catch(() => ({}))
    if (r.ok) setState('done'); else { setState('idle'); setErr(d.error || 'Something went wrong.') }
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
    <form className="form" onSubmit={submit}>
      <input name="name" autoComplete="name" aria-label="Parent name" placeholder="Parent name *" value={f.name} onChange={set('name')} required maxLength={100} />
      <div className="two">
        <input name="phone" autoComplete="tel" aria-label="Phone or WhatsApp number" placeholder="Phone / WhatsApp" value={f.phone} onChange={set('phone')} maxLength={30} inputMode="tel" />
        <input name="email" autoComplete="email" aria-label="Email" placeholder="Email" type="email" value={f.email} onChange={set('email')} maxLength={120} />
      </div>
      <div className="two">
        <input name="childAge" aria-label="Child's age" placeholder="Child's age" value={f.childAge} onChange={set('childAge')} maxLength={30} />
        <input name="country" autoComplete="country-name" aria-label="Country" placeholder="Country" value={f.country} onChange={set('country')} maxLength={60} />
      </div>
      <textarea name="message" aria-label="Message" placeholder="Anything you'd like to tell us? (optional)" rows={3} value={f.message} onChange={set('message')} maxLength={1000} />
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
      <small>Add a phone number or email so we can reach you.</small>
    </form>
  )
}
