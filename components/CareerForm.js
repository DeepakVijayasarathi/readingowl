'use client'
import { useState } from 'react'
import Icon from '@/components/Icon'

const MAX = 5 * 1024 * 1024

export default function CareerForm({ role = '' }) {
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')

  async function submit(e) {
    e.preventDefault()
    const body = new FormData(e.currentTarget)
    if (body.get('resume')?.size > MAX) { setErr('Your resume is too large. Please use a file under 5 MB.'); return }
    setState('sending'); setErr('')
    try {
      const r = await fetch('/api/careers', { method: 'POST', body })
      const d = await r.json().catch(() => ({}))
      if (r.ok) { setState('done'); return }
      setErr(d.error || (r.status === 413 ? 'Your resume is too large for upload. Please try a smaller file.' : 'Something went wrong. Please try again.'))
    } catch { setErr('Could not send. Please check your connection and try again.') }
    setState('idle')
  }

  if (state === 'done') return (
    <div className="form done" role="status">
      <div className="ok-ico"><Icon name="check" size={36} /></div>
      <h3>Thank you!</h3>
      <p>We have received your application. We will contact you if there is a suitable opening.</p>
    </div>
  )
  return (
    <form className="form career-form" onSubmit={submit}>
      <input name="name" autoComplete="name" aria-label="Your name" placeholder="Your name *" required maxLength={100} />
      <div className="two">
        <input name="phone" autoComplete="tel" inputMode="tel" aria-label="Phone or WhatsApp number" placeholder="Phone / WhatsApp *" required maxLength={30} />
        <input name="email" type="email" autoComplete="email" aria-label="Email" placeholder="Email *" required maxLength={120} />
      </div>
      <input name="role" defaultValue={role} aria-label="Role you are interested in" placeholder="Role, e.g. phonics teacher" maxLength={80} />
      <textarea name="message" aria-label="About you" placeholder="Tell us about your experience" rows={4} maxLength={2000} />
      <label className="file-field">
        <span><b>Resume *</b><small>PDF or Word, up to 5 MB</small></span>
        <input name="resume" type="file" required accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
      </label>
      <label className="consent"><input name="consent" type="checkbox" value="yes" required /> <span>I agree that Reading Owl may keep my details and resume to contact me about work.</span></label>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Leave empty" name="website" />
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send application'}</button>
    </form>
  )
}
