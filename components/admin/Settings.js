'use client'
import { useEffect, useState } from 'react'
import { api, Field } from './ui'
import { SerpPreview, Meter } from './Blog'

export default function Settings({ fields, title, seo, siteUrl, onSaved }) {
  const [s, setS] = useState(null)
  const [msg, setMsg] = useState('')
  useEffect(() => { api('/api/admin/settings').then(setS) }, [])
  async function save(e) {
    e.preventDefault(); setMsg('')
    try { const patch = Object.fromEntries(fields.filter(f => f.k).map(f => [f.k, s[f.k]])); setS(await api('/api/admin/settings', 'PUT', patch)); setMsg('Saved'); onSaved?.() } catch (er) { setMsg(er.message) }
  }
  if (!s) return <p>Loading…</p>
  return (
    <form className="adm-form" onSubmit={save}>
      <h2>{title}</h2>
      {seo && <SerpPreview title={s.seoTitle} url={siteUrl.replace(/^https?:\/\//, '')} description={s.seoDescription} site={s.businessName} />}
      {fields.map((f, i) => f.g ? <h3 key={i} className="grp">{f.g}</h3> : (
        <Field key={f.k} f={f} value={s[f.k]} onChange={v => setS({ ...s, [f.k]: v })}
          hint={seo && f.k === 'seoTitle' ? <Meter value={(s.seoTitle || '').length} min={30} max={60} label="chars" /> : seo && f.k === 'seoDescription' ? <Meter value={(s.seoDescription || '').length} min={90} max={160} label="chars" /> : null} />
      ))}
      {msg && <p className={msg === 'Saved' ? 'ok' : 'err'}>{msg}</p>}
      <div><button className="btn">Save settings</button></div>
    </form>
  )
}
