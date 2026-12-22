'use client'
import { useEffect, useState } from 'react'

export const api = async (url, method = 'GET', body) => {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) { const e = new Error(d.error || 'Request failed'); if (d.fields) e.fields = d.fields; throw e }
  return d
}

export const day = d => (d ? new Date(d).toISOString().slice(0, 10) : '')
export const fmt = d => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
export const fmtTime = d => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
export const ago = d => {
  const m = Math.round((Date.now() - new Date(d)) / 60000)
  if (m < 1) return 'just now'; if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60); if (h < 24) return `${h}h ago`
  const n = Math.round(h / 24); return n < 30 ? `${n}d ago` : fmt(d)
}

function ImageField({ f, id, value, onChange, hint, error, onPickImage }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  async function pick(e) {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setBusy(true); setErr('')
    try {
      const fd = new FormData(); fd.append('file', file)
      const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || 'Upload failed')
      onChange(d.url)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="fld">
      <label htmlFor={id}>{f.l}</label>
      <div className="img-up">
        {value ? <img src={value} alt={`Preview: ${f.l}`} onError={e => { e.currentTarget.style.opacity = .3 }} onLoad={e => { e.currentTarget.style.opacity = '' }} /> : <span className="img-none">No image</span>}
        <div>
          <label className="btn small ghost img-btn">{busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} disabled={busy} hidden /></label>
          {onPickImage && <button type="button" className="btn small ghost" onClick={() => onPickImage(onChange, value)}>Choose from library</button>}
          {value && <button type="button" className="btn small ghost" onClick={() => onChange('')}>Remove</button>}
          <input id={id} type="text" aria-invalid={error ? true : undefined} placeholder="or paste an image address" value={value ?? ''} onChange={e => onChange(e.target.value)} />
          <small>JPG, PNG, WebP or GIF, up to 5 MB.</small>
          {err && <small className="err" role="alert">{err}</small>}
          {error && <small className="err" role="alert">{error}</small>}
        </div>
      </div>
      {hint}
    </div>
  )
}

function PdfField({ f, id, value, onChange, hint, error }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  async function pick(e) {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setBusy(true); setErr('')
    try {
      const fd = new FormData(); fd.append('file', file); fd.append('as', 'pdf')
      const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || (r.status === 413 ? 'File is too large for the server.' : 'Upload failed'))
      onChange(d.url)
    } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div className="fld">
      <label htmlFor={id}>{f.l}</label>
      <div className="row">
        <label className="btn small ghost img-btn">{busy ? 'Uploading…' : value ? 'Replace PDF' : 'Upload PDF'}<input type="file" accept="application/pdf,.pdf" onChange={pick} disabled={busy} hidden /></label>
        {value && <a className="btn small ghost" href={value} target="_blank" rel="noreferrer">View PDF</a>}
        {value && <button type="button" className="btn small ghost" onClick={() => onChange('')}>Remove</button>}
      </div>
      <input id={id} type="text" placeholder="or paste a PDF address" value={value ?? ''} onChange={e => onChange(e.target.value)} />
      <small>PDF up to 5 MB. Upload only a few sample pages, not the whole book.</small>
      {err && <small className="err" role="alert">{err}</small>}
      {error && <small className="err" role="alert">{error}</small>}
      {hint}
    </div>
  )
}

export function Field({ f, value, onChange, hint, error, onPickImage }) {
  const id = 'f_' + f.k
  if (f.t === 'pdf') return <PdfField f={f} id={id} value={value} onChange={onChange} hint={hint} error={error} />
  if (f.t === 'image') return <ImageField f={f} id={id} value={value} onChange={onChange} hint={hint} error={error} onPickImage={onPickImage} />
  if (f.t === 'bool') return <label className="chk"><input type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)} /> {f.l}</label>
  const len = String(value ?? '').length
  const over = f.max && len > f.max
  const desc = [f.help && id + '_h', f.max && id + '_c', error && id + '_e'].filter(Boolean).join(' ') || undefined
  const common = { id, 'aria-invalid': error ? true : undefined, 'aria-required': f.req ? true : undefined, 'aria-describedby': desc }
  return (
    <div className="fld">
      <label htmlFor={id}>{f.l}{f.req && <span className="req" title="Required"> *</span>}</label>
      {f.t === 'textarea' ? <textarea {...common} rows={f.big ? 16 : 4} value={value ?? ''} onChange={e => onChange(e.target.value)} />
        : f.t === 'select' ? <select {...common} value={value ?? ''} onChange={e => onChange(e.target.value)}>{f.opts.map(o => <option key={o}>{o}</option>)}</select>
        : <input {...common} type={f.t === 'number' ? 'number' : f.t === 'date' ? 'date' : f.t === 'datetime-local' ? 'datetime-local' : f.t === 'url' ? 'url' : 'text'} min={f.t === 'number' ? f.min : undefined} max={f.t === 'number' ? f.max : undefined} placeholder={f.ph || ''} value={value ?? ''} onChange={e => onChange(e.target.value)} />}
      {f.help && <small id={id + '_h'} className="hint">{f.help}</small>}
      {f.max && f.t !== 'number' ? <small id={id + '_c'} className={`hint ctr${over ? ' over' : ''}`}>{len}/{f.max}</small> : null}
      {error && <small id={id + '_e'} className="err" role="alert">{error}</small>}
      {hint}
    </div>
  )
}

export const Stat = ({ label, value, sub, tone }) => (
  <div className={`stat ${tone || ''}`}><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>
)
export const Pill = ({ tone = 'gray', children }) => <span className={`pill ${tone}`}>{children}</span>
export const Card = ({ title, action, children, className = '' }) => (
  <section className={`card-a ${className}`}>{(title || action) && <header><h3>{title}</h3>{action}</header>}{children}</section>
)
export const Empty = ({ children }) => <p className="empty">{children}</p>

// Bars: [{label, value}] -> accessible SVG bar chart
export function Bars({ data, height = 150, color = 'var(--o)' }) {
  const max = Math.max(1, ...data.map(d => d.value))
  const w = 100 / data.length
  return (
    <svg viewBox={`0 0 100 ${height / 3}`} preserveAspectRatio="none" className="bars" role="img" aria-label={`Bar chart: ${data.map(d => `${d.label} ${d.value}`).join(', ')}`} style={{ height }}>
      {data.map((d, i) => {
        const h = (d.value / max) * (height / 3 - 4)
        return <rect key={i} x={i * w + w * 0.15} y={height / 3 - h} width={w * 0.7} height={Math.max(h, d.value ? 0.6 : 0.25)} rx="0.6" fill={d.value ? color : '#f1e4d6'}><title>{d.label}: {d.value}</title></rect>
      })}
    </svg>
  )
}

export function HBars({ data, color = 'var(--o)' }) {
  const max = Math.max(1, ...data.map(d => d.value))
  if (!data.length) return <Empty>No data yet.</Empty>
  return <ul className="hbars">{data.map(d => <li key={d.label}><span title={d.label}>{d.label}</span><i><u style={{ width: `${(d.value / max) * 100}%`, background: color }} /></i><b>{d.value}</b></li>)}</ul>
}

export function Ring({ value, size = 64 }) {
  const tone = value >= 80 ? '#22a559' : value >= 55 ? '#e6a100' : '#d64545'
  const r = 26, c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`SEO score ${value} out of 100`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="#f1e4d6" strokeWidth="7" />
      <circle cx="32" cy="32" r={r} fill="none" stroke={tone} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} transform="rotate(-90 32 32)" />
      <text x="32" y="37" textAnchor="middle" fontSize="16" fontWeight="800" fill="#1f2a44">{value}</text>
    </svg>
  )
}

export function Drawer({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const k = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="drawer-bg" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <header><h3>{title}</h3><button className="x" onClick={onClose} aria-label="Close">×</button></header>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  )
}

export function toCsv(rows, cols) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`
  return [cols.map(c => q(c.l)).join(','), ...rows.map(r => cols.map(c => q(c.get(r))).join(','))].join('\n')
}
export function download(name, text) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }))
  a.download = name; a.click(); URL.revokeObjectURL(a.href)
}
