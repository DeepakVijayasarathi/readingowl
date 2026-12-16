'use client'
import { useState } from 'react'
import Brand from './Brand'
import { srcLabel } from './Analytics'
import { ago, day, fmt, Pill } from './ui'
import { scoreOf, TIER_TONE } from './Enquiries'
import { LEAD_STATUSES } from '@/lib/schema'

const PAGE = 6
const initials = n => String(n || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()

export default function Pipeline({ leads, onOpen }) {
  const [find, setFind] = useState('')
  const [hot, setHot] = useState(false)
  const [shown, setShown] = useState({})
  const today = day(new Date())
  const all = leads.map(scoreOf)
  const q = find.trim().toLowerCase()
  const rows = all.filter(l => (!hot || l.tier === 'hot') && (!q || [l.name, l.country, l.phone].some(v => String(v || '').toLowerCase().includes(q))))

  return (
    <div className="pl">
      <div className="pl-bar">
        <input type="search" value={find} onChange={e => setFind(e.target.value)} placeholder="Search name, country or phone" aria-label="Search the pipeline" />
        <button type="button" aria-pressed={hot} onClick={() => setHot(!hot)}>Hot only</button>
        <span>{rows.length} of {all.length} enquiries</span>
      </div>
      <div className="pl-board">{LEAD_STATUSES.map(s => {
        const col = rows.filter(l => (l.status || 'new') === s).sort((a, b) => b.score - a.score || String(b.createdAt).localeCompare(a.createdAt))
        const limit = shown[s] || PAGE
        const share = rows.length ? Math.round((col.length / rows.length) * 100) : 0
        return (
          <section key={s} data-s={s} aria-label={s}>
            <header><i /><h4>{s}</h4><b>{col.length}</b></header>
            <div className="pl-share" title={`${share}% of the enquiries shown`}><u style={{ width: `${share}%` }} /></div>
            {!col.length && <p className="pl-none">No one here.</p>}
            {col.slice(0, limit).map(l => {
              const open = !['enrolled', 'lost'].includes(s)
              const late = open && l.followUp && l.followUp < today
              return (
                <button type="button" key={l.id} className="pl-card" onClick={() => onOpen(l.id)}>
                  <span className="pl-top">
                    <span className="pl-av" aria-hidden="true">{initials(l.name)}</span>
                    <span><strong>{l.name}</strong><small>{[l.childAge && `Age ${l.childAge}`, l.country].filter(Boolean).join(' · ') || l.phone}</small></span>
                  </span>
                  <span className="pl-foot">
                    <small title={l.src ? srcLabel(l.src) : ''}>{l.src && <Brand name={l.src} size={14} />}{ago(l.createdAt)}</small>
                    <Pill tone={TIER_TONE[l.tier]}>{l.score} {l.tier}</Pill>
                  </span>
                  {open && l.followUp && <span className={`pl-due ${late ? 'late' : ''}`}>{late ? 'Overdue since' : l.followUp === today ? 'Follow up today' : 'Follow up'}{l.followUp !== today && ` ${fmt(l.followUp)}`}</span>}
                </button>
              )
            })}
            {col.length > limit && <button type="button" className="pl-more" onClick={() => setShown({ ...shown, [s]: limit + PAGE * 2 })}>Show more ({col.length - limit})</button>}
          </section>
        )
      })}</div>
    </div>
  )
}
