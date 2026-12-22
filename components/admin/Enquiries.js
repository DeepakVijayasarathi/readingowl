'use client'
import { useMemo, useState } from 'react'
import Icon from '../Icon'
import { api, ago, fmt, fmtTime, day, Card, Drawer, Empty, Pill, Stat, download } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { srcLabel, countryName } from './Analytics'
import './Enquiries.css'

export const STATUS_TONE = { new: 'orange', contacted: 'blue', 'demo booked': 'purple', enrolled: 'green', lost: 'gray' }
const today = () => day(new Date())
const closed = s => s === 'enrolled' || s === 'lost'
const stOf = l => l.status || 'new'
const isOverdue = l => !!l.followUp && l.followUp < today() && !closed(stOf(l))
const isDueToday = l => !!l.followUp && l.followUp === today() && !closed(stOf(l))
const isDue = l => isOverdue(l) || isDueToday(l)
const tagsOf = l => (Array.isArray(l.tags) ? l.tags : [])

// CSV: quote every cell, double embedded quotes, neutralise spreadsheet formulas.
const csvCell = v => {
  let s = String(v ?? '')
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
  return `"${s.replace(/"/g, '""')}"`
}
const buildCsv = (rows, cols) => [cols.map(c => csvCell(c.l)).join(','), ...rows.map(r => cols.map(c => csvCell(c.get(r))).join(','))].join('\r\n')

function Detail({ lead, onSaved, onDeleted, onError }) {
  const [f, setF] = useState({ status: stOf(lead), notes: lead.notes || '', followUp: lead.followUp || '', tags: tagsOf(lead) })
  const [tagIn, setTagIn] = useState('')
  const [note, setNote] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const dirty = f.status !== stOf(lead) || f.notes !== (lead.notes || '') || f.followUp !== (lead.followUp || '')
    || f.tags.join('|') !== tagsOf(lead).join('|') || !!note.trim()
  const digits = (lead.phone || '').replace(/\D/g, '')
  const wa = `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${lead.name}, thanks for your enquiry about Reading Owl phonics classes for your child.`)}`
  const timeline = useMemo(() => {
    const a = (Array.isArray(lead.activity) ? lead.activity : []).filter(x => x && x.at && x.text)
    return [...a, { at: lead.createdAt, type: 'received', text: 'Enquiry received' }].sort((x, y) => String(y.at).localeCompare(String(x.at)))
  }, [lead])

  function addTag(raw) {
    const t = raw.trim().replace(/\s+/g, ' ').slice(0, 30)
    if (t && !f.tags.some(x => x.toLowerCase() === t.toLowerCase()) && f.tags.length < 20) setF(p => ({ ...p, tags: [...p.tags, t] }))
    setTagIn('')
  }
  async function save() {
    setMsg(''); setBusy(true)
    const tags = tagIn.trim() ? [...f.tags, tagIn.trim()] : f.tags
    try {
      await api(`/api/admin/leads/${lead.id}`, 'PUT', { status: f.status, notes: f.notes, followUp: f.followUp, tags, addNote: note })
      setNote(''); setTagIn(''); setMsg('Saved'); onSaved()
    } catch (e) { setMsg(e.message) } finally { setBusy(false) }
  }
  async function del() {
    if (!confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`)) return
    try { await api(`/api/admin/leads/${lead.id}`, 'DELETE'); onDeleted() } catch (e) { onError(e.message) }
  }
  return (
    <div className="detail">
      <div className="crm-act">
        {digits && <a className="btn small wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={16} /> WhatsApp</a>}
        {lead.phone && <a className="btn small ghost" href={`tel:${lead.phone}`}><Icon name="phone" size={16} /> Call</a>}
        {lead.email && <a className="btn small ghost" href={`mailto:${lead.email}`}><Icon name="mail" size={16} /> Email</a>}
      </div>
      <dl className="kv">
        <dt>Received</dt><dd>{fmtTime(lead.createdAt)} <small>({ago(lead.createdAt)})</small></dd>
        <dt>Phone</dt><dd>{lead.phone || '—'}</dd>
        <dt>Email</dt><dd>{lead.email || '—'}</dd>
        <dt>Country</dt><dd>{lead.country || '—'}</dd>
        <dt>Child age</dt><dd>{lead.childAge || '—'}</dd>
        {lead.geo && <><dt>Detected</dt><dd>{countryName(lead.geo)} <small>(from visit, not typed)</small></dd></>}
        {lead.src && <><dt>Found us via</dt><dd>{srcLabel(lead.src)}{lead.eng ? ` (${lead.eng})` : ''}{lead.ref ? ` · ${lead.ref}` : ''}</dd></>}
        {lead.landing && <><dt>Arrived on</dt><dd>{lead.landing}</dd></>}
        {lead.page && <><dt>Enquired on</dt><dd>{lead.page}</dd></>}
        {lead.intent && <><dt>Interested in</dt><dd>{lead.intent.replaceAll('-', ' ')}</dd></>}
      </dl>
      <h4>Their message</h4>
      <p className="quote">{lead.message || <i>No message left.</i>}</p>
      <h4>Follow-up</h4>
      <div className="fld"><label htmlFor="ls">Status</label>
        <select id="ls" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="fld"><label htmlFor="lf">Follow-up date</label>
        <div className="row"><input id="lf" type="date" value={f.followUp} onChange={e => setF({ ...f, followUp: e.target.value })} />
          {f.followUp && <button type="button" className="btn small ghost" onClick={() => setF({ ...f, followUp: '' })}>Clear</button>}</div></div>
      <div className="fld"><label htmlFor="lt">Tags</label>
        <div className="crm-tagedit">
          {f.tags.map(t => <span key={t} className="crm-tag">{t}<button type="button" aria-label={`Remove tag ${t}`} onClick={() => setF({ ...f, tags: f.tags.filter(x => x !== t) })}>×</button></span>)}
          <input id="lt" type="text" value={tagIn} placeholder="Add a tag, press Enter" maxLength={30}
            onChange={e => setTagIn(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagIn) } }} onBlur={() => tagIn.trim() && addTag(tagIn)} />
        </div></div>
      <div className="fld"><label htmlFor="ln">Private notes</label><textarea id="ln" rows={4} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} placeholder="Prefers evening slots…" /></div>
      <div className="fld"><label htmlFor="lnn">Log a note to the timeline</label><textarea id="lnn" rows={2} value={note} onChange={e => setNote(e.target.value)} placeholder="Called on Monday, will confirm Friday" maxLength={2000} /></div>
      <div aria-live="polite">{msg && <p className={msg === 'Saved' ? 'ok' : 'err'}>{msg}</p>}</div>
      <div className="row"><button className="btn" disabled={!dirty || busy} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</button><button className="btn danger" onClick={del}>Delete</button></div>
      <h4>Activity</h4>
      <ol className="crm-tl">
        {timeline.map((a, i) => <li key={i} className={a.type}>{a.text}<small>{fmtTime(a.at)}</small></li>)}
      </ol>
    </div>
  )
}

function Card2({ lead, dragging, onOpen, onMove, onDragStart, onDragEnd }) {
  const od = isOverdue(lead), dt = isDueToday(lead)
  return (
    <div className={`crm-card${dragging ? ' drag' : ''}`} draggable onDragStart={e => onDragStart(e, lead.id)} onDragEnd={onDragEnd}>
      <div className="top"><button type="button" className="nm" onClick={() => onOpen(lead.id)}>{lead.name}</button><small title={fmtTime(lead.createdAt)}>{ago(lead.createdAt)}</small></div>
      {(lead.phone || lead.email) && <small>{lead.phone || lead.email}</small>}
      {lead.message && <small>{lead.message.slice(0, 70)}{lead.message.length > 70 ? '…' : ''}</small>}
      {lead.followUp && <small className={od ? 'late' : ''}>Follow-up {fmt(lead.followUp)}{od ? ' (overdue)' : dt ? ' (today)' : ''}</small>}
      {tagsOf(lead).length > 0 && <div className="crm-tags">{tagsOf(lead).map(t => <span key={t} className="crm-tag">{t}</span>)}</div>}
      <select aria-label={`Move ${lead.name} to`} value={stOf(lead)} onChange={e => onMove(lead.id, e.target.value)}>{LEAD_STATUSES.map(s => <option key={s} value={s}>Move to: {s}</option>)}</select>
    </div>
  )
}

export default function Enquiries({ leads, reload }) {
  const [view, setView] = useState('table')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [country, setCountry] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [due, setDue] = useState('all')
  const [open, setOpen] = useState(null)
  const [sel, setSel] = useState(() => new Set())
  const [bulkStatus, setBulkStatus] = useState('')
  const [err, setErr] = useState('')
  const [working, setWorking] = useState(false)
  const [dragId, setDragId] = useState(null)
  const [overCol, setOverCol] = useState(null)
  const [pending, setPending] = useState({}) // optimistic status overrides

  const all = useMemo(() => leads.map(l => (pending[l.id] ? { ...l, status: pending[l.id] } : l)), [leads, pending])
  const counts = useMemo(() => Object.fromEntries(LEAD_STATUSES.map(s => [s, all.filter(l => stOf(l) === s).length])), [all])
  const countries = useMemo(() => [...new Set(all.map(l => l.country).filter(Boolean))].sort(), [all])
  const overdue = all.filter(isOverdue).length
  const dueToday = all.filter(isDueToday).length
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase()
    return all.filter(l => {
      if (status !== 'all' && stOf(l) !== status) return false
      if (country !== 'all' && l.country !== country) return false
      const d = day(l.createdAt)
      if (from && d < from) return false
      if (to && d > to) return false
      if (due === 'overdue' && !isOverdue(l)) return false
      if (due === 'today' && !isDueToday(l)) return false
      if (due === 'due' && !isDue(l)) return false
      if (due === 'none' && l.followUp) return false
      return !n || [l.name, l.phone, l.email, l.message, l.country, l.notes, tagsOf(l).join(' ')].some(v => String(v || '').toLowerCase().includes(n))
    })
  }, [all, q, status, country, from, to, due])
  const current = all.find(l => l.id === open)
  const selRows = rows.filter(l => sel.has(l.id))
  const allSel = rows.length > 0 && selRows.length === rows.length
  const filtered = q || status !== 'all' || country !== 'all' || from || to || due !== 'all'

  function toggle(id) { setSel(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n }) }
  function toggleAll() { setSel(allSel ? new Set() : new Set(rows.map(l => l.id))) }
  function clearFilters() { setQ(''); setStatus('all'); setCountry('all'); setFrom(''); setTo(''); setDue('all') }

  async function move(id, s) {
    const lead = leads.find(l => l.id === id)
    if (!lead || stOf(lead) === s) return
    setErr(''); setPending(p => ({ ...p, [id]: s }))
    try { await api(`/api/admin/leads/${id}`, 'PUT', { status: s }); await reload() } catch (e) { setErr(e.message) }
    setPending(p => { const n = { ...p }; delete n[id]; return n })
  }
  async function bulkMove() {
    if (!bulkStatus || !selRows.length) return
    setWorking(true); setErr('')
    let failed = 0
    for (const l of selRows) { try { if (stOf(l) !== bulkStatus) await api(`/api/admin/leads/${l.id}`, 'PUT', { status: bulkStatus }) } catch { failed++ } }
    await reload(); setWorking(false); setBulkStatus(''); setSel(new Set())
    if (failed) setErr(`${failed} enquir${failed === 1 ? 'y' : 'ies'} could not be updated.`)
  }
  async function bulkDelete() {
    if (!selRows.length || !confirm(`Delete ${selRows.length} enquir${selRows.length === 1 ? 'y' : 'ies'}? This cannot be undone.`)) return
    setWorking(true); setErr('')
    let failed = 0
    for (const l of selRows) { try { await api(`/api/admin/leads/${l.id}`, 'DELETE') } catch { failed++ } }
    await reload(); setWorking(false); setSel(new Set())
    if (failed) setErr(`${failed} enquir${failed === 1 ? 'y' : 'ies'} could not be deleted.`)
  }
  function exportCsv() {
    const src = selRows.length ? selRows : rows
    download(`enquiries-${today()}.csv`, buildCsv(src, [
      { l: 'Received', get: r => r.createdAt }, { l: 'Name', get: r => r.name }, { l: 'Phone', get: r => r.phone }, { l: 'Email', get: r => r.email },
      { l: 'Country', get: r => r.country }, { l: 'Child age', get: r => r.childAge }, { l: 'Status', get: r => stOf(r) },
      { l: 'Interest', get: r => r.intent }, { l: 'Tags', get: r => tagsOf(r).join('; ') },
      { l: 'Follow-up', get: r => r.followUp }, { l: 'Message', get: r => r.message }, { l: 'Notes', get: r => r.notes },
    ]))
  }

  const dragStart = (e, id) => { setDragId(id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id) }
  const dragEnd = () => { setDragId(null); setOverCol(null) }
  const drop = (e, s) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain') || dragId; setDragId(null); setOverCol(null); if (id) move(id, s) }

  return (
    <div>
      <div className="stats">
        <Stat label="Total enquiries" value={all.length} />
        <Stat label="New (untouched)" value={counts.new} tone={counts.new ? 'hot' : ''} />
        <Stat label="Follow-ups due" value={overdue + dueToday} tone={overdue ? 'hot' : ''} sub={overdue || dueToday ? `${overdue} overdue · ${dueToday} today` : ''} />
        <Stat label="Enrolled" value={counts.enrolled} sub={all.length ? `${Math.round((counts.enrolled / all.length) * 100)}% conversion` : ''} />
      </div>
      <Card title="All enquiries" action={
        <div className="crm-bar" style={{ margin: 0 }}>
          {overdue > 0 && <button type="button" className="crm-badge" onClick={() => setDue('overdue')}>{overdue} overdue</button>}
          {dueToday > 0 && <button type="button" className="crm-badge soft" onClick={() => setDue('today')}>{dueToday} due today</button>}
          <div className="crm-seg" role="group" aria-label="View">
            <button type="button" className={view === 'table' ? 'on' : ''} aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
            <button type="button" className={view === 'board' ? 'on' : ''} aria-pressed={view === 'board'} onClick={() => setView('board')}>Pipeline</button>
          </div>
          <button type="button" className="btn small ghost" onClick={exportCsv} disabled={!rows.length}><Icon name="download" size={15} /> Export CSV ({selRows.length || rows.length})</button>
        </div>}>
        <div className="chips" role="group" aria-label="Filter by status">
          <button type="button" className={status === 'all' ? 'on' : ''} aria-pressed={status === 'all'} onClick={() => setStatus('all')}>All <i>{all.length}</i></button>
          {LEAD_STATUSES.map(s => <button type="button" key={s} className={status === s ? 'on' : ''} aria-pressed={status === s} onClick={() => setStatus(s)}>{s} <i>{counts[s]}</i></button>)}
        </div>
        <div className="crm-filters">
          <div className="grow"><label htmlFor="cq">Search</label><input id="cq" type="search" placeholder="Name, phone, email, message, tag…" value={q} onChange={e => setQ(e.target.value)} /></div>
          <div><label htmlFor="cc">Country</label><select id="cc" value={country} onChange={e => setCountry(e.target.value)}><option value="all">All countries</option>{countries.map(c => <option key={c}>{c}</option>)}</select></div>
          <div><label htmlFor="cd">Follow-up</label><select id="cd" value={due} onChange={e => setDue(e.target.value)}>
            <option value="all">Any</option><option value="due">Due or overdue</option><option value="overdue">Overdue</option><option value="today">Due today</option><option value="none">No follow-up set</option></select></div>
          <div><label htmlFor="cf">Received from</label><input id="cf" type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} /></div>
          <div><label htmlFor="ct">Received to</label><input id="ct" type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} /></div>
          {filtered && <button type="button" className="btn small ghost" onClick={clearFilters}>Clear filters</button>}
        </div>
        <div aria-live="polite">{err && <p className="err">{err}</p>}</div>
        {selRows.length > 0 && (
          <div className="crm-bulk" role="region" aria-label="Bulk actions">
            <b>{selRows.length} selected</b>
            <label className="sr-only" htmlFor="cbs" style={{ position: 'absolute', left: -9999 }}>Change status of selected</label>
            <select id="cbs" value={bulkStatus} onChange={e => setBulkStatus(e.target.value)}><option value="">Change status to…</option>{LEAD_STATUSES.map(s => <option key={s}>{s}</option>)}</select>
            <button type="button" className="btn small" disabled={!bulkStatus || working} onClick={bulkMove}>Apply</button>
            <button type="button" className="btn small danger" disabled={working} onClick={bulkDelete}>Delete</button>
            <button type="button" className="btn small ghost" onClick={() => setSel(new Set())}>Clear</button>
          </div>
        )}
        {!all.length ? <Empty>No enquiries yet. They appear here when someone submits the form on your website.</Empty>
          : !rows.length ? <Empty>No enquiries match these filters.</Empty>
          : view === 'table' ? (
            <div className="tbl-wrap"><table className="tbl">
              <thead><tr><th className="crm-c"><input className="crm-chk" type="checkbox" checked={allSel} onChange={toggleAll} aria-label="Select all shown enquiries" /></th><th>Parent</th><th>Contact</th><th>Country</th><th>Source</th><th>Status</th><th>Follow-up</th><th>Received</th></tr></thead>
              <tbody>{rows.map(l => (
                <tr key={l.id} tabIndex={0} aria-selected={sel.has(l.id)} onClick={() => setOpen(l.id)} onKeyDown={e => e.target === e.currentTarget && e.key === 'Enter' && setOpen(l.id)} className={stOf(l) === 'new' ? 'unread' : ''}>
                  <td className="crm-c" onClick={e => e.stopPropagation()}><input className="crm-chk" type="checkbox" checked={sel.has(l.id)} onChange={() => toggle(l.id)} aria-label={`Select ${l.name}`} /></td>
                  <td><b>{l.name}</b>{l.message && <small>{l.message.slice(0, 60)}{l.message.length > 60 ? '…' : ''}</small>}
                    {tagsOf(l).length > 0 && <span className="crm-tags">{tagsOf(l).map(t => <span key={t} className="crm-tag">{t}</span>)}</span>}</td>
                  <td>{l.phone || '—'}<small>{l.email}</small></td>
                  <td>{l.country || (l.geo ? countryName(l.geo) : '—')}</td><td>{l.src ? srcLabel(l.src) : '—'}{(l.page || l.landing) && <small>{l.page || l.landing}</small>}</td>
                  <td><Pill tone={STATUS_TONE[stOf(l)]}>{stOf(l)}</Pill></td>
                  <td className={isOverdue(l) ? 'late' : ''}>{l.followUp ? fmt(l.followUp) : '—'}{isOverdue(l) && <small>overdue</small>}{isDueToday(l) && <small>today</small>}</td>
                  <td title={fmtTime(l.createdAt)}>{ago(l.createdAt)}</td>
                </tr>))}</tbody>
            </table></div>
          ) : (
            <div className="crm-board">
              {LEAD_STATUSES.map(s => {
                const col = rows.filter(l => stOf(l) === s)
                return (
                  <section key={s} className={`crm-col${overCol === s ? ' over' : ''}`} aria-label={`${s}, ${col.length} enquiries`}
                    onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (overCol !== s) setOverCol(s) }}
                    onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOverCol(null) }}
                    onDrop={e => drop(e, s)}>
                    <h4><span>{s}</span><i>{col.length}</i></h4>
                    {col.map(l => <Card2 key={l.id} lead={l} dragging={dragId === l.id} onOpen={setOpen} onMove={move} onDragStart={dragStart} onDragEnd={dragEnd} />)}
                    {!col.length && <p className="none">Drop here</p>}
                  </section>
                )
              })}
            </div>
          )}
      </Card>
      <Drawer open={!!current} onClose={() => setOpen(null)} title={current ? current.name : ''}>
        {current && <Detail key={current.id} lead={current} onSaved={reload} onDeleted={() => { setOpen(null); reload() }} onError={setErr} />}
      </Drawer>
    </div>
  )
}
