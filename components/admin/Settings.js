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
  const groups = fields.reduce((all, f) => { if (f.g) all.push({ name: f.g, items: [] }); else { if (!all.length) all.push({ name: title, items: [] }); all.at(-1).items.push(f) } return all }, [])
  const jump = i => document.getElementById(`set-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <form className="st" onSubmit={save}>
      {groups.length > 1 && <nav aria-label="Settings sections">{groups.map((g, i) => <button type="button" key={g.name} onClick={() => jump(i)}>{g.name.replace(/\s*\(.*\)/, '')}</button>)}</nav>}
      {seo && <section><SerpPreview title={s.seoTitle} url={siteUrl.replace(/^https?:\/\//, '')} description={s.seoDescription} site={s.businessName} /></section>}
      {groups.map((g, i) => (
        <section key={g.name} id={`set-${i}`}>
          <h2>{g.name}</h2>
          <div>{g.items.map(f => (
            <Field key={f.k} f={f} value={s[f.k]} onChange={v => setS({ ...s, [f.k]: v })}
              hint={seo && f.k === 'seoTitle' ? <Meter value={(s.seoTitle || '').length} min={30} max={60} label="chars" /> : seo && f.k === 'seoDescription' ? <Meter value={(s.seoDescription || '').length} min={90} max={160} label="chars" /> : null} />
          ))}</div>
        </section>
      ))}
      <footer>
        {msg && <p className={msg === 'Saved' ? 'ok' : 'err'} role="status">{msg}</p>}
        <button className="btn">Save settings</button>
      </footer>
    </form>
  )
}
