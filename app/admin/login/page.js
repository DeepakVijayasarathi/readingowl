'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const POINTS = [
  ['Enquiries in one inbox', 'Track every parent from first message to enrolment.'],
  ['Blog with live SEO scoring', 'Write posts that Google can find.'],
  ['Site-wide SEO audit', 'Spot missing titles and descriptions in seconds.'],
]

export default function Login() {
  const router = useRouter()
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function go(e) {
    e.preventDefault(); setErr(''); setBusy(true)
    try {
      const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) })
      if (r.ok) { router.push('/admin'); return }
      setErr((await r.json().catch(() => ({}))).error || 'Login failed')
    } catch { setErr('Network error. Please try again.') }
    setBusy(false)
  }

  return (
    <main className="lg">
      <section className="lg-brand" aria-hidden="true">
        <div className="lg-orb a" /><div className="lg-orb b" />
        <img src="/logo/reading-owl-orange.png" alt="" height="72" />
        <h2>Reading Owl<br />Admin Console</h2>
        <p>Everything you need to run your phonics classes online.</p>
        <ul>{POINTS.map(([t, d]) => <li key={t}><span>✓</span><div><b>{t}</b><small>{d}</small></div></li>)}</ul>
      </section>
      <section className="lg-form">
        <form onSubmit={go} aria-labelledby="lg-h">
          <img className="lg-mobile-logo" src="/logo/reading-owl-orange.png" alt="" height="56" />
          <h1 id="lg-h">Welcome back</h1>
          <p className="lg-sub">Sign in to manage your website.</p>
          <label htmlFor="pw">Password</label>
          <div className="lg-pw">
            <input id="pw" type={show ? 'text' : 'password'} placeholder="Enter admin password" value={pw} onChange={e => setPw(e.target.value)} autoFocus autoComplete="current-password" aria-invalid={!!err} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
          </div>
          {err && <p className="lg-err" role="alert">{err}</p>}
          <button className="btn lg-btn" disabled={busy || !pw}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <a className="lg-back" href="/">← Back to website</a>
        </form>
      </section>
    </main>
  )
}
