'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Login() {
  const router = useRouter()
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  async function go(e) {
    e.preventDefault(); setErr('')
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) })
    if (r.ok) router.push('/admin'); else setErr((await r.json().catch(() => ({}))).error || 'Login failed')
  }
  return (
    <div className="adm-login">
      <form onSubmit={go}>
        <img src="/logo/reading-owl-orange.png" alt="" height="80" />
        <h1>Admin login</h1>
        <input type="password" placeholder="Password" value={pw} onChange={e => setPw(e.target.value)} autoFocus />
        {err && <p className="err">{err}</p>}
        <button className="btn">Sign in</button>
      </form>
    </div>
  )
}
