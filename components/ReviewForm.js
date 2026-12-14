'use client'
import { useState } from 'react'
import Icon from './Icon'

export default function ReviewForm() {
  const [f, setF] = useState({ name: '', location: '', rating: 5, text: '', consent: false, website: '' })
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  async function submit(e) {
    e.preventDefault(); setState('sending'); setErr('')
    const r = await fetch('/api/review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
    const d = await r.json().catch(() => ({}))
    if (r.ok) setState('done'); else { setState('idle'); setErr(d.error || 'Something went wrong.') }
  }
  if (state === 'done') return (
    <div className="form done"><div className="ok-ico"><Icon name="check" size={36} /></div>
      <h3>Thank you, {f.name}!</h3><p>We really appreciate your kind words. Your review will appear on our website after we check it.</p></div>
  )
  return (
    <form className="form" onSubmit={submit}>
      <input name="name" autoComplete="name" aria-label="Your name" placeholder="Your name *" value={f.name} onChange={set('name')} required maxLength={80} />
      <input name="location" aria-label="City and country" placeholder="City / country (optional)" value={f.location} onChange={set('location')} maxLength={80} />
      <fieldset className="rate"><legend>How would you rate us?</legend>
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} type="button" aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={f.rating >= n} className={f.rating >= n ? 'on' : ''} onClick={() => setF({ ...f, rating: n })}><Icon name={f.rating >= n ? 'star' : 'star-o'} size={30} /></button>
        ))}
      </fieldset>
      <textarea name="text" aria-label="Your review" placeholder="Tell us about your child's experience with Reading Owl *" rows={5} value={f.text} onChange={set('text')} required minLength={10} maxLength={1200} />
      <label className="consent"><input type="checkbox" checked={f.consent} onChange={set('consent')} /> I am happy for Reading Owl to show my review, with my name and city, on the website.</label>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Submit my review'}</button>
    </form>
  )
}
