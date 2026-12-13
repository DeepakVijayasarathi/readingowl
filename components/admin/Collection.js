'use client'
import { useCallback, useEffect, useState } from 'react'
import { api, Field } from './ui'

export default function Collection({ name, schema }) {
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const load = useCallback(() => api(`/api/admin/${name}`).then(setItems).catch(e => setMsg(e.message)), [name])
  useEffect(() => { setItems(null); setEditing(null); setMsg(''); load() }, [load])
  const blank = () => Object.fromEntries(schema.fields.map(f => [f.k, f.d ?? (f.t === 'bool' ? false : '')]))
  async function save(e) {
    e.preventDefault(); setMsg('')
    try {
      const { id, createdAt, updatedAt, ...data } = editing
      if (id) await api(`/api/admin/${name}/${id}`, 'PUT', data); else await api(`/api/admin/${name}`, 'POST', data)
      setEditing(null); load(); setMsg('Saved')
    } catch (er) { setMsg(er.message) }
  }
  async function del(it) { if (confirm(`Delete "${it[schema.title] || 'this item'}"?`)) { await api(`/api/admin/${name}/${it.id}`, 'DELETE'); load() } }

  if (editing) return (
    <form className="adm-form" onSubmit={save}>
      <h2>{editing.id ? 'Edit' : 'Add'} · {schema.label}</h2>
      {schema.fields.map(f => <Field key={f.k} f={f} value={editing[f.k]} onChange={v => setEditing({ ...editing, [f.k]: v })} />)}
      {msg && <p className="err">{msg}</p>}
      <div className="row"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>
  )
  return (
    <div>
      <div className="adm-bar"><div /><button className="btn small" onClick={() => { setMsg(''); setEditing(blank()) }}>+ Add new</button></div>
      {schema.help && <p className="help">{schema.help}</p>}
      {msg && <p className="ok">{msg}</p>}
      {!items ? <p>Loading…</p> : !items.length ? <p className="empty">Nothing here yet. Click “Add new”.</p> : (
        <ul className="adm-list">
          {items.map(it => (
            <li key={it.id}>
              <div><b>{it[schema.title] || '(untitled)'}</b> {!it.published && <span className="pill gray">hidden</span>}
                <small>{[it.category, it.url, it.location, it.date].filter(Boolean).join(' · ').slice(0, 90)}</small></div>
              <div className="row"><button className="btn small ghost" onClick={() => { setMsg(''); setEditing({ ...blank(), ...it }) }}>Edit</button><button className="btn small danger" onClick={() => del(it)}>Delete</button></div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
