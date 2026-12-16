'use client'
import { useEffect, useState } from 'react'
import Icon from '../Icon'

export const api = async (url, method = 'GET', body) => {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || 'Request failed')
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

function ImageField({ f, id, value, onChange, hint }) {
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
        {value ? <img src={value} alt="" /> : <span className="img-none">No image</span>}
        <div>
          <label className="btn small ghost img-btn">{busy ? 'Uploading…' : value ? 'Replace image' : 'Upload image'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} disabled={busy} hidden /></label>
          {value && <button type="button" className="btn small ghost" onClick={() => onChange('')}>Remove</button>}
          <input id={id} type="text" placeholder="or paste an image address" value={value ?? ''} onChange={e => onChange(e.target.value)} />
          <small>JPG, PNG, WebP or GIF, up to 5 MB.</small>
          {err && <small className="err">{err}</small>}
        </div>
      </div>
      {hint}
    </div>
  )
}

export function Field({ f, value, onChange, hint }) {
  const id = 'f_' + f.k
  if (f.t === 'image') return <ImageField f={f} id={id} value={value} onChange={onChange} hint={hint} />
  if (f.t === 'bool') return <label className="chk"><input type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)} /> {f.l}</label>
  return (
    <div className="fld">
      <label htmlFor={id}>{f.l}{f.req && ' *'}</label>
      {f.t === 'textarea' ? <textarea id={id} rows={f.big ? 16 : 4} value={value ?? ''} onChange={e => onChange(e.target.value)} />
        : f.t === 'select' ? <select id={id} value={value ?? ''} onChange={e => onChange(e.target.value)}>{f.opts.map(o => <option key={o}>{o}</option>)}</select>
        : <input id={id} type={f.t === 'number' ? 'number' : f.t === 'date' ? 'date' : f.t === 'datetime-local' ? 'datetime-local' : f.t === 'url' ? 'url' : 'text'} placeholder={f.ph || ''} value={value ?? ''} onChange={e => onChange(e.target.value)} />}
      {hint}
    </div>
  )
}

// The icon follows from what the tile counts, so pages do not each have to pick one.
const STAT_ICONS = [[/overdue/i, 'clock'], [/untouched/i, 'sparkles'], [/enrolled|covered$|^published/i, 'check'], [/enquir/i, 'inbox'], [/not covered|need|issue/i, 'target'], [/404/, 'help'], [/post score|seo score/i, 'trend'], [/keyword|search engine/i, 'target'], [/post|indexable/i, 'file'], [/visitor|arrivals/i, 'globe']]
export const Stat = ({ label, value, sub, tone }) => (
  <div className={`stat ${tone || ''}`}><span><i aria-hidden="true"><Icon name={STAT_ICONS.find(([re]) => re.test(label))?.[1] || 'trend'} size={18} /></i>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>
)
export const Pill = ({ tone = 'gray', children }) => <span className={`pill ${tone}`}>{children}</span>
export const Card = ({ title, action, children, className = '' }) => (
  <section className={`card-a ${className}`}>{(title || action) && <header><h3>{title}</h3>{action}</header>}{children}</section>
)
export const Empty = ({ children }) => <p className="empty">{children}</p>

// Bars: [{label, value}] -> column chart with scale, summary and a value on hover or focus
const shortDate = l => (/^\d{4}-\d\d-\d\d$/.test(l) ? new Date(l + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }) : l)
export function Bars({ data, height = 190, color }) {
  const total = data.reduce((a, d) => a + d.value, 0)
  const peak = data.reduce((a, d) => (d.value > a.value ? d : a), data[0] || { value: 0, label: '' })
  // Four equal steps, so every gridline is a whole number.
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2500, 5000, 10000].find(n => n * 4 >= peak.value) || Math.ceil(peak.value / 4)
  const max = step * 4
  const every = Math.max(1, Math.ceil(data.length / 6))
  return (
    <figure className="chart">
      <dl className="chart-sum">{[['Total', total.toLocaleString()], ['Average', data.length ? (total / data.length).toFixed(1) : 0], ['Busiest', peak.value ? `${shortDate(peak.label)} · ${peak.value}` : '—']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="chart-body" style={{ height }} role="img" aria-label={`Column chart: ${data.map(d => `${d.label} ${d.value}`).join(', ')}`}>
        <div className="chart-y">{[4, 3, 2, 1, 0].map(n => <span key={n}>{n * step}</span>)}</div>
        <div className="chart-plot">
          <div className="chart-grid">{[4, 3, 2, 1, 0].map(n => <i key={n} />)}</div>
          <div className={`chart-cols ${data.length > 45 ? 'dense' : ''}`}>{data.map((d, i) => (
            <div key={i} className={`chart-col ${i < data.length / 6 ? 'first' : i > data.length * 5 / 6 ? 'last' : ''}`}>
              {d.value > 0 && <u className={d === peak ? 'top' : ''} style={{ height: `${(d.value / max) * 100}%`, background: color }} />}
              <span><b>{d.value}</b>{shortDate(d.label)}</span>
            </div>
          ))}</div>
        </div>
      </div>
      <div className="chart-x" aria-hidden="true">{data.map((d, i) => <span key={i}>{(data.length - 1 - i) % every === 0 ? <em>{shortDate(d.label)}</em> : null}</span>)}</div>
    </figure>
  )
}

export function HBars({ data, color = 'var(--o)' }) {
  const max = Math.max(1, ...data.map(d => d.value))
  if (!data.length) return <Empty>No data yet.</Empty>
  return <ul className="hbars">{data.map(d => <li key={d.label}><span title={d.label}>{d.icon}{d.label}</span><i><u style={{ width: `${(d.value / max) * 100}%`, background: d.color || color }} /></i><b>{d.value}</b></li>)}</ul>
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
    window.addEventListener('keydown', k)
    const before = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.documentElement.style.overflow = before }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="drawer-bg" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <header><h3>{title}</h3><button type="button" className="x" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button></header>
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
