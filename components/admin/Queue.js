'use client'
import { useState } from 'react'
import Icon from '../Icon'
import Brand from './Brand'
import { ago, day, fmt, Empty, Pill } from './ui'
import { srcLabel } from './Analytics'
import { STATUS_TONE } from './Enquiries'

const initials = n => n.replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
const PAGE = 8

export default function Queue({ queue, next, busy, onOpen, onAdvance }) {
  const [filter, setFilter] = useState('all')
  const [shown, setShown] = useState(PAGE)
  const today = day(new Date())
  const late = l => l.followUp && l.followUp < today
  const FILTERS = [['all', 'Everyone', () => true], ['hot', 'Hot', l => l.tier === 'hot'], ['new', 'Not contacted', l => (l.status || 'new') === 'new'], ['late', 'Overdue', late]]
  const rows = queue.filter(FILTERS.find(f => f[0] === filter)[2])
  const [first, ...rest] = rows

  const interest = l => (l.intent || '').replace(/[_-]/g, ' ').replace(' and ', ' & ')
  const digits = l => (l.phone || '').replace(/\D/g, '')
  const status = l => l.status || 'new'
  const due = l => (!l.followUp ? 'No date set' : late(l) ? `Overdue since ${fmt(l.followUp)}` : l.followUp === today ? 'Due today' : `Due ${fmt(l.followUp)}`)
  const who = l => <small>{l.src && <><Brand name={l.src} size={13} />{srcLabel(l.src)} · </>}{ago(l.createdAt)}</small>
  const tags = l => [l.childAge && `Age ${l.childAge}`, interest(l), l.country].filter(Boolean)
  const score = l => <span className={`qx-score ${l.tier}`} style={{ '--p': l.score }} title={`Lead score ${l.score} of 100, ${l.tier}`}><b>{l.score}</b></span>
  const actions = (l, wide) => <>
    {digits(l) && <a className="qx-btn wa" href={`https://wa.me/${digits(l)}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${l.name}`} title="WhatsApp"><Icon name="message" size={17} />{wide && 'WhatsApp'}</a>}
    <button type="button" className="qx-btn" onClick={() => onOpen(l.id)} aria-label={`Open ${l.name}`} title="Open details"><Icon name="external" size={16} />{wide && 'Details'}</button>
    <button type="button" className="qx-btn go" disabled={busy === l.id} onClick={() => onAdvance(l)}><Icon name="check" size={16} />{next[status(l)][1]}</button>
  </>
  const ICONS = { all: 'inbox', hot: 'target', new: 'sparkles', late: 'clock' }

  return (
    <div className="qx">
      <div className="qx-filters" role="group" aria-label="Filter the queue">{FILTERS.map(([k, label, test]) => (
        <button type="button" key={k} className={k} aria-pressed={filter === k} onClick={() => { setFilter(k); setShown(PAGE) }}>
          <i aria-hidden="true"><Icon name={ICONS[k]} size={18} /></i><span><b>{queue.filter(test).length}</b><small>{label}</small></span>
        </button>
      ))}</div>

      {!first ? <Empty>Nothing here. You are all caught up.</Empty> : <>
        <article className="qx-first">
          <div className="qx-first-main">
            <span className="qx-label"><Icon name="sparkles" size={14} /> Contact this parent first</span>
            <div className="qx-id"><span className="qx-av" aria-hidden="true">{initials(first.name)}</span><div><button type="button" className="qx-name" onClick={() => onOpen(first.id)}>{first.name}</button>{who(first)}</div></div>
            <div className="qx-tags">{tags(first).map(t => <span key={t}>{t}</span>)}</div>
            <blockquote>{first.message || 'No message left.'}</blockquote>
          </div>
          <div className="qx-first-side">
            {score(first)}
            <div className="qx-when"><Pill tone={STATUS_TONE[status(first)]}>{status(first)}</Pill><span className={late(first) ? 'late' : ''}>{due(first)}</span></div>
            <div className="qx-stack">{actions(first, true)}</div>
          </div>
        </article>

        {rest.length > 0 && <>
          <h2 className="qx-h">Then these <span>{rest.length}</span></h2>
          <ol className="qx-list">{rest.slice(0, shown - 1).map((l, i) => (
            <li key={l.id}>
              <span className="qx-rank">{i + 2}</span>
              <div className="qx-id"><span className="qx-av" aria-hidden="true">{initials(l.name)}</span><div><button type="button" className="qx-name" onClick={() => onOpen(l.id)}>{l.name}</button>{who(l)}</div></div>
              <div className="qx-about"><p title={l.message || ''}>{l.message || 'No message left.'}</p><small>{tags(l).join(' · ')}</small></div>
              <div className="qx-when"><Pill tone={STATUS_TONE[status(l)]}>{status(l)}</Pill><span className={late(l) ? 'late' : ''}>{due(l)}</span></div>
              {score(l)}
              <div className="qx-acts">{actions(l)}</div>
            </li>
          ))}</ol>
        </>}
        {rows.length > shown && <button type="button" className="qx-more" onClick={() => setShown(shown + PAGE)}>Show more ({rows.length - shown} left)</button>}
      </>}
    </div>
  )
}
