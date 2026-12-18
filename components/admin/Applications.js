'use client'
import { useState } from 'react'
import Icon from '../Icon'
import { api, ago, fmtTime, Card, Drawer, Empty, Pill, Stat } from './ui'
import { STATUS_TONE } from './Enquiries'

const STATUSES = ['new', 'reviewed', 'shortlisted', 'not suitable']
const TONE = { new: STATUS_TONE.new, reviewed: STATUS_TONE.contacted, shortlisted: STATUS_TONE.enrolled, 'not suitable': STATUS_TONE.lost }

function Detail({ item, reload, close }) {
  const [f, setF] = useState({ status: item.status || 'new', notes: item.notes || '' })
  const [msg, setMsg] = useState('')
  const dirty = f.status !== (item.status || 'new') || f.notes !== (item.notes || '')
  const digits = (item.phone || '').replace(/\D/g, '')
  async function save() {
    setMsg('')
    try { await api(`/api/admin/applications/${item.id}`, 'PUT', f); setMsg('Saved'); reload() } catch (e) { setMsg(e.message) }
  }
  async function del() {
    if (!confirm(`Delete ${item.name}'s application and resume? This cannot be undone.`)) return
    try { await api(`/api/admin/applications/${item.id}`, 'DELETE'); close(); reload() } catch (e) { setMsg(e.message) }
  }
  return (
    <div className="detail">
      <div className="actions">
        <a className="btn small" href={`/api/admin/applications/${item.id}`} download><Icon name="download" size={16} /> Download resume</a>
        {digits && <a className="btn small wa" href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer"><Icon name="message" size={16} /> WhatsApp</a>}
        {item.email && <a className="btn small ghost" href={`mailto:${item.email}`}><Icon name="mail" size={16} /> Email</a>}
      </div>
      <dl className="kv">
        <dt>Received</dt><dd>{fmtTime(item.createdAt)} <small>({ago(item.createdAt)})</small></dd>
        <dt>Phone</dt><dd>{item.phone || '—'}</dd>
        <dt>Email</dt><dd>{item.email || '—'}</dd>
        <dt>Role</dt><dd>{item.role || '—'}</dd>
      </dl>
      <h4>About them</h4>
      <p className="quote">{item.message || <i>No message left.</i>}</p>
      <div className="fld"><label htmlFor="as">Status</label>
        <select id="as" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
      <div className="fld"><label htmlFor="an">Private notes</label><textarea id="an" rows={4} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></div>
      {msg && <p className={msg === 'Saved' ? 'ok' : 'err'}>{msg}</p>}
      <div className="row"><button className="btn" disabled={!dirty} onClick={save}>Save changes</button><button className="btn danger" onClick={del}>Delete</button></div>
    </div>
  )
}

export default function Applications({ items, reload }) {
  const [open, setOpen] = useState(null)
  const current = items.find(a => a.id === open)
  const count = s => items.filter(a => (a.status || 'new') === s).length
  return (
    <div>
      <div className="stats">
        <Stat label="Total applications" value={items.length} />
        <Stat label="New (not reviewed)" value={count('new')} tone={count('new') ? 'hot' : ''} />
        <Stat label="Shortlisted" value={count('shortlisted')} />
      </div>
      <Card title="All applications">
        {!items.length ? <Empty>No applications yet. They appear here when someone applies on the Careers page.</Empty> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Name</th><th>Contact</th><th>Role</th><th>Status</th><th>Received</th><th>Resume</th></tr></thead>
            <tbody>{items.map(a => (
              <tr key={a.id} tabIndex={0} onClick={() => setOpen(a.id)} onKeyDown={e => e.key === 'Enter' && setOpen(a.id)} className={(a.status || 'new') === 'new' ? 'unread' : ''}>
                <td><b>{a.name}</b></td><td>{a.phone}<small>{a.email}</small></td><td>{a.role || '—'}</td>
                <td><Pill tone={TONE[a.status || 'new']}>{a.status || 'new'}</Pill></td>
                <td title={fmtTime(a.createdAt)}>{ago(a.createdAt)}</td>
                <td><a className="link" href={`/api/admin/applications/${a.id}`} download onClick={e => e.stopPropagation()}>Download</a></td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>
      <Drawer open={!!current} onClose={() => setOpen(null)} title={current ? current.name : ''}>
        {current && <Detail key={current.id} item={current} reload={reload} close={() => setOpen(null)} />}
      </Drawer>
    </div>
  )
}
