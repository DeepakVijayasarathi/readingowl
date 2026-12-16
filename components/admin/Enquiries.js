'use client'
import { Fragment, useMemo, useState } from 'react'
import Icon from '../Icon'
import Brand from './Brand'
import { api, ago, fmt, fmtTime, day, Card, Drawer, Empty, Pill, Stat, toCsv, download } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { srcLabel, countryName } from './Analytics'
import { qualify } from '@/lib/leadScore'

export const STATUS_TONE = { new: 'orange', contacted: 'blue', 'demo booked': 'purple', enrolled: 'green', lost: 'gray' }
const today = () => day(new Date())
export const TIER_TONE = { hot: 'red', warm: 'amber', cold: 'blue' }
// Older enquiries have no stored score, so work it out on the fly.
export const scoreOf = l => (l.tier ? l : { ...l, ...qualify(l) })
const isOverdue = l => l.followUp && l.followUp < today() && !['enrolled', 'lost'].includes(l.status)

export function Detail({ lead, onSaved, onDeleted }) {
  const [f, setF] = useState({ status: lead.status || 'new', notes: lead.notes || '', followUp: lead.followUp || '' })
  const [msg, setMsg] = useState('')
  const [reply, setReply] = useState('')
  const [thinking, setThinking] = useState('')
  const [kind, setKind] = useState('first')
  const [lang, setLang] = useState('english')
  const [summary, setSummary] = useState('')
  const dirty = f.status !== (lead.status || 'new') || f.notes !== (lead.notes || '') || f.followUp !== (lead.followUp || '')
  const digits = (lead.phone || '').replace(/\D/g, '')
  async function save() {
    setMsg('')
    try { await api(`/api/admin/leads/${lead.id}`, 'PUT', f); setMsg('Saved'); onSaved() } catch (e) { setMsg(e.message) }
  }
  async function ask(task) {
    setMsg(''); setThinking(task)
    try {
      const { childAge, country, intent, message } = lead
      const r = await api('/api/admin/ai', 'POST', { task, kind, lang, childAge, country, intent, message, status: f.status })
      if (task === 'reply') setReply(r.text.replace('{name}', lead.name)); else setSummary(r.text)
    } catch (e) { setMsg(e.message) }
    setThinking('')
  }
  async function del() { if (confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`)) { await api(`/api/admin/leads/${lead.id}`, 'DELETE'); onDeleted() } }
  const wa = `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${lead.name}, thanks for your enquiry about Reading Owl phonics classes for your child.`)}`
  const q = scoreOf(lead)
  const initials = lead.name.replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()
  const facts = [['Child age', lead.childAge], ['Interested in', lead.intent?.replace(/[-_]/g, ' ')], ['Country', lead.country], ['Found us via', lead.src && <span className="brand-src"><Brand name={lead.src} />{srcLabel(lead.src)}{lead.eng ? ` (${lead.eng})` : ''}</span>]]
  const more = [['Phone', lead.phone], ['Email', lead.email], ['Received', `${fmtTime(lead.createdAt)} (${ago(lead.createdAt)})`], ['Detected country', lead.geo && countryName(lead.geo)], ['Referrer', lead.ref], ['Arrived on', lead.landing], ['Enquired on', lead.page], ['Campaign', lead.campaign], ['Ad', lead.ad]].filter(([, v]) => v)
  return (
    <div className="ld">
      <div className="ld-col">
      <div className="ld-hero">
        <span className="ld-avatar" aria-hidden="true">{initials}</span>
        <div><b>{lead.name}</b><small>Received {ago(lead.createdAt)}</small></div>
        <Pill tone={STATUS_TONE[f.status]}>{f.status}</Pill>
      </div>
      <div className="ld-actions">
        {digits && <a className="wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={20} />WhatsApp</a>}
        {lead.phone && <a href={`tel:${lead.phone}`}><Icon name="phone" size={20} />Call</a>}
        {lead.email && <a href={`mailto:${lead.email}`}><Icon name="mail" size={20} />Email</a>}
      </div>
      <section className={`ld-score ${q.tier}`}>
        <header><span>Lead score</span><b>{q.score}<small>/100</small></b><Pill tone={TIER_TONE[q.tier]}>{q.tier}</Pill></header>
        <i><u style={{ width: `${q.score}%` }} /></i>
        <ul>{q.reasons.length ? q.reasons.map(r => <li key={r}>{r}</li>) : <li>Not enough details yet</li>}</ul>
      </section>
      <dl className="ld-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || '—'}</dd></div>)}</dl>
      <h4>Their message</h4>
      <p className="ld-msg">{lead.message || <i>No message left.</i>}</p>
      </div>
      <div className="ld-col">
      <section className="ld-aibox">
        <b>✦ AI assistant</b>
        <div className="two">
          <select value={kind} onChange={e => setKind(e.target.value)} aria-label="Reply type"><option value="first">First reply</option><option value="follow">Follow-up</option><option value="demo">Book a demo</option><option value="fees">Fees question</option></select>
          <select value={lang} onChange={e => setLang(e.target.value)} aria-label="Reply language"><option value="english">English</option><option value="tamil">Tamil</option><option value="hindi">Hindi</option></select>
        </div>
        <div className="two">
          <button type="button" className="ld-ai" disabled={!!thinking} onClick={() => ask('reply')}>{thinking === 'reply' ? 'Writing…' : 'Draft reply'}</button>
          <button type="button" className="ld-ai" disabled={!!thinking} onClick={() => ask('summary')}>{thinking === 'summary' ? 'Thinking…' : 'Suggest next step'}</button>
        </div>
        {summary && <p className="ai-out">{summary}</p>}
      </section>
      {reply && <div className="ai-reply">
        <textarea rows={7} aria-label="Drafted reply" value={reply} onChange={e => setReply(e.target.value)} />
        <div className="row">
          {digits && <a className="btn small wa" href={`https://wa.me/${digits}?text=${encodeURIComponent(reply)}`} target="_blank" rel="noreferrer">Send on WhatsApp</a>}
          <button type="button" className="btn small ghost" onClick={() => navigator.clipboard.writeText(reply)}>Copy</button>
        </div>
      </div>}
      <h4>Follow-up</h4>
      <div className="ld-chips" role="group" aria-label="Status">{LEAD_STATUSES.map(s => <button type="button" key={s} aria-pressed={f.status === s} onClick={() => setF({ ...f, status: s })}>{s}</button>)}</div>
      <div className="fld"><label htmlFor="lf">Follow-up date</label><input id="lf" type="date" value={f.followUp} onChange={e => setF({ ...f, followUp: e.target.value })} /></div>
      <div className="ld-chips">{[['Today', 0], ['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7]].map(([l, n]) => { const v = day(Date.now() + n * 864e5); return <button type="button" key={l} aria-pressed={f.followUp === v} onClick={() => setF({ ...f, followUp: v })}>{l}</button> })}</div>
      <div className="fld"><label htmlFor="ln">Private notes</label><textarea id="ln" rows={4} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} placeholder="Called on Monday, prefers evening slots…" /></div>
      <details className="ld-more"><summary>All details</summary><dl className="kv">{more.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl></details>
      {msg && <p className={msg === 'Saved' ? 'ok' : 'err'} role="status">{msg}</p>}
      </div>
      <div className="ld-save"><button className="btn danger" onClick={del}>Delete</button><button className="btn" disabled={!dirty} onClick={save}>Save changes</button></div>
    </div>
  )
}

export default function Enquiries({ leads, reload }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [country, setCountry] = useState('all')
  const [open, setOpen] = useState(null)
  const [tier, setTier] = useState('all')
  const [note, setNote] = useState('')
  async function syncGoogle() {
    setNote('Syncing…')
    try {
      const r = await api('/api/admin/google-sync', 'POST')
      setNote(r.simulated ? `Test mode: ${r.count} enquiries would be sent to Google Sheets. Nothing was sent.` : `Sent ${r.count} enquiries to Google Sheets.`)
    } catch (e) { setNote(e.message) }
  }
  const counts = useMemo(() => Object.fromEntries(LEAD_STATUSES.map(s => [s, leads.filter(l => (l.status || 'new') === s).length])), [leads])
  const countries = useMemo(() => [...new Set(leads.map(l => l.country).filter(Boolean))].sort(), [leads])
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase()
    return leads.filter(l => (status === 'all' || (l.status || 'new') === status) && (country === 'all' || l.country === country) && (tier === 'all' || scoreOf(l).tier === tier)
      && (!n || [l.name, l.phone, l.email, l.message, l.country].some(v => String(v || '').toLowerCase().includes(n))))
  }, [leads, q, status, country, tier])
  const overdue = leads.filter(isOverdue).length
  const current = leads.find(l => l.id === open)

  function exportCsv() {
    download(`enquiries-${today()}.csv`, toCsv(rows, [
      { l: 'Received', get: r => r.createdAt }, { l: 'Name', get: r => r.name }, { l: 'Phone', get: r => r.phone }, { l: 'Email', get: r => r.email },
      { l: 'Country', get: r => r.country }, { l: 'Child age', get: r => r.childAge }, { l: 'Status', get: r => r.status || 'new' },
      { l: 'Interest', get: r => r.intent },
      { l: 'Follow-up', get: r => r.followUp }, { l: 'Message', get: r => r.message }, { l: 'Notes', get: r => r.notes },
    ]))
  }

  return (
    <div>
      <div className="stats">
        <Stat label="Total enquiries" value={leads.length} />
        <Stat label="New (untouched)" value={counts.new} tone={counts.new ? 'hot' : ''} />
        <Stat label="Follow-ups overdue" value={overdue} tone={overdue ? 'hot' : ''} />
        <Stat label="Enrolled" value={counts.enrolled} sub={leads.length ? `${Math.round((counts.enrolled / leads.length) * 100)}% conversion` : ''} />
      </div>
      <Card title="All enquiries" action={<div className="row"><button className="btn small ghost" onClick={syncGoogle}>Sync to Google Sheets</button><button className="btn small ghost" onClick={exportCsv} disabled={!rows.length}>Export CSV ({rows.length})</button></div>}>
        {note && <p className="help" role="status">{note}</p>}
        <div className="chips" role="tablist" aria-label="Filter by status">
          <button className={status === 'all' ? 'on' : ''} onClick={() => setStatus('all')}>All <i>{leads.length}</i></button>
          {LEAD_STATUSES.map(s => <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{s} <i>{counts[s]}</i></button>)}
        </div>
        <div className="filters">
          <select value={tier} onChange={e => setTier(e.target.value)} aria-label="Filter by lead score"><option value="all">All scores</option><option value="hot">Hot</option><option value="warm">Warm</option><option value="cold">Cold</option></select>
          <input type="search" placeholder="Search name, phone, email, message…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search enquiries" />
          <select value={country} onChange={e => setCountry(e.target.value)} aria-label="Filter by country"><option value="all">All countries</option>{countries.map(c => <option key={c}>{c}</option>)}</select>
        </div>
        {!leads.length ? <Empty>No enquiries yet. They appear here when someone submits the form on your website.</Empty>
          : !rows.length ? <Empty>No enquiries match these filters.</Empty> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Parent</th><th>Contact</th><th>Country</th><th>Source</th><th>Score</th><th>Status</th><th>Follow-up</th><th>Received</th></tr></thead>
            <tbody>{rows.map(l => (
              <tr key={l.id} tabIndex={0} onClick={() => setOpen(l.id)} onKeyDown={e => e.key === 'Enter' && setOpen(l.id)} className={(l.status || 'new') === 'new' ? 'unread' : ''}>
                <td><b>{l.name}</b>{l.message && <small>{l.message.slice(0, 60)}{l.message.length > 60 ? '…' : ''}</small>}</td>
                <td>{l.phone || '—'}<small>{l.email}</small></td>
                <td>{l.country || (l.geo ? countryName(l.geo) : '—')}</td><td>{l.src ? <span className="brand-src"><Brand name={l.src} />{srcLabel(l.src)}</span> : '—'}{(l.page || l.landing) && <small>{l.page || l.landing}</small>}</td>
                <td><Pill tone={TIER_TONE[scoreOf(l).tier]}>{scoreOf(l).tier} {scoreOf(l).score}</Pill></td>
                <td><Pill tone={STATUS_TONE[l.status || 'new']}>{l.status || 'new'}</Pill></td>
                <td className={isOverdue(l) ? 'late' : ''}>{l.followUp ? fmt(l.followUp) : '—'}{isOverdue(l) && <small>overdue</small>}</td>
                <td title={fmtTime(l.createdAt)}>{ago(l.createdAt)}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>
      <Drawer open={!!current} onClose={() => setOpen(null)} title={current ? current.name : ''}>
        {current && <Detail key={current.id} lead={current} onSaved={reload} onDeleted={() => { setOpen(null); reload() }} />}
      </Drawer>
    </div>
  )
}
