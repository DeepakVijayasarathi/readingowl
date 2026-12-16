'use client'
import { useMemo, useState } from 'react'
import Icon from '../Icon'
import { api, ago, fmt, fmtTime, day, Card, Drawer, Empty, Pill, Stat, toCsv, download } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { srcLabel, countryName } from './Analytics'

export const STATUS_TONE = { new: 'orange', contacted: 'blue', 'demo booked': 'purple', enrolled: 'green', lost: 'gray' }
const today = () => day(new Date())
const isOverdue = l => l.followUp && l.followUp < today() && !['enrolled', 'lost'].includes(l.status)

function Detail({ lead, onSaved, onDeleted }) {
  const [f, setF] = useState({ status: lead.status || 'new', notes: lead.notes || '', followUp: lead.followUp || '' })
  const [msg, setMsg] = useState('')
  const dirty = f.status !== (lead.status || 'new') || f.notes !== (lead.notes || '') || f.followUp !== (lead.followUp || '')
  const digits = (lead.phone || '').replace(/\D/g, '')
  async function save() {
    setMsg('')
    try { await api(`/api/admin/leads/${lead.id}`, 'PUT', f); setMsg('Saved'); onSaved() } catch (e) { setMsg(e.message) }
  }
  async function del() { if (confirm(`Delete the enquiry from ${lead.name}? This cannot be undone.`)) { await api(`/api/admin/leads/${lead.id}`, 'DELETE'); onDeleted() } }
  const wa = `https://wa.me/${digits}?text=${encodeURIComponent(`Hi ${lead.name}, thanks for your enquiry about Reading Owl phonics classes for your child.`)}`
  return (
    <div className="detail">
      <div className="actions">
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
      <div className="fld"><label htmlFor="lf">Follow-up date</label><input id="lf" type="date" value={f.followUp} onChange={e => setF({ ...f, followUp: e.target.value })} /></div>
      <div className="fld"><label htmlFor="ln">Private notes</label><textarea id="ln" rows={5} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} placeholder="Called on Monday, prefers evening slots…" /></div>
      {msg && <p className={msg === 'Saved' ? 'ok' : 'err'}>{msg}</p>}
      <div className="row"><button className="btn" disabled={!dirty} onClick={save}>Save changes</button><button className="btn danger" onClick={del}>Delete</button></div>
    </div>
  )
}

export default function Enquiries({ leads, reload }) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [country, setCountry] = useState('all')
  const [open, setOpen] = useState(null)
  const counts = useMemo(() => Object.fromEntries(LEAD_STATUSES.map(s => [s, leads.filter(l => (l.status || 'new') === s).length])), [leads])
  const countries = useMemo(() => [...new Set(leads.map(l => l.country).filter(Boolean))].sort(), [leads])
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase()
    return leads.filter(l => (status === 'all' || (l.status || 'new') === status) && (country === 'all' || l.country === country)
      && (!n || [l.name, l.phone, l.email, l.message, l.country].some(v => String(v || '').toLowerCase().includes(n))))
  }, [leads, q, status, country])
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
      <Card title="All enquiries" action={<button className="btn small ghost" onClick={exportCsv} disabled={!rows.length}>Export CSV ({rows.length})</button>}>
        <div className="chips" role="tablist" aria-label="Filter by status">
          <button className={status === 'all' ? 'on' : ''} onClick={() => setStatus('all')}>All <i>{leads.length}</i></button>
          {LEAD_STATUSES.map(s => <button key={s} className={status === s ? 'on' : ''} onClick={() => setStatus(s)}>{s} <i>{counts[s]}</i></button>)}
        </div>
        <div className="filters">
          <input type="search" placeholder="Search name, phone, email, message…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search enquiries" />
          <select value={country} onChange={e => setCountry(e.target.value)} aria-label="Filter by country"><option value="all">All countries</option>{countries.map(c => <option key={c}>{c}</option>)}</select>
        </div>
        {!leads.length ? <Empty>No enquiries yet. They appear here when someone submits the form on your website.</Empty>
          : !rows.length ? <Empty>No enquiries match these filters.</Empty> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Parent</th><th>Contact</th><th>Country</th><th>Source</th><th>Status</th><th>Follow-up</th><th>Received</th></tr></thead>
            <tbody>{rows.map(l => (
              <tr key={l.id} tabIndex={0} onClick={() => setOpen(l.id)} onKeyDown={e => e.key === 'Enter' && setOpen(l.id)} className={(l.status || 'new') === 'new' ? 'unread' : ''}>
                <td><b>{l.name}</b>{l.message && <small>{l.message.slice(0, 60)}{l.message.length > 60 ? '…' : ''}</small>}</td>
                <td>{l.phone || '—'}<small>{l.email}</small></td>
                <td>{l.country || (l.geo ? countryName(l.geo) : '—')}</td><td>{l.src ? srcLabel(l.src) : '—'}{(l.page || l.landing) && <small>{l.page || l.landing}</small>}</td>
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
