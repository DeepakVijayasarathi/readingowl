'use client'
import { useCallback, useEffect, useState } from 'react'
import Icon from '../Icon'
import { api, Field } from './ui'

export default function Collection({ name, schema }) {
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState('')
  const [thinking, setThinking] = useState(false)
  const [find, setFind] = useState('')
  // Reviews are left out on purpose: they must be parents' own words.
  const aiKey = { faqs: 'answer', products: 'description', programs: 'description', reels: 'caption' }[name]
  async function write() {
    const f = schema.fields.find(x => x.k === aiKey)
    const title = name === 'reels' ? 'An Instagram reel from our phonics classes' : editing[schema.title]
    if (!title?.trim()) { setMsg('Add the ' + (name === 'faqs' ? 'question' : 'name') + ' first.'); return }
    if (editing[aiKey]?.trim() && !confirm('Replace the current text?')) return
    setMsg(''); setThinking(true)
    try { const r = await api('/api/admin/ai', 'POST', { task: 'field', label: f.l, title }); setEditing(x => ({ ...x, [aiKey]: r.text })) } catch (e) { setMsg(e.message) }
    setThinking(false)
  }
  const load = useCallback(() => api(`/api/admin/${name}`).then(setItems).catch(e => setMsg(e.message)), [name])
  useEffect(() => { setItems(null); setEditing(null); setMsg(''); setFind(''); load() }, [load])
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
      {aiKey && <button type="button" className="btn small ghost ai-field" disabled={thinking} onClick={write}>{thinking ? 'Writing…' : `✦ Write ${aiKey} with AI`}</button>}
      {msg && <p className="err">{msg}</p>}
      <div className="row"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>
  )
  const q = find.trim().toLowerCase()
  const rows = (items || []).filter(it => !q || Object.values(it).some(v => typeof v === 'string' && v.toLowerCase().includes(q)))
  const live = (items || []).filter(it => it.published).length
  const edit = it => { setMsg(''); setEditing({ ...blank(), ...it }) }
  // What each card shows depends on the kind of content.
  const view = (it, i) => {
    if (name === 'reels') return { mark: <Icon name="video" size={19} />, title: it.caption || `Reel ${i + 1}`, meta: 'Instagram', link: /^https:\/\//.test(it.url) ? it.url : '' }
    if (name === 'reviews') return { mark: String(it.name || '?')[0].toUpperCase(), title: it.name, meta: [it.location, it.source].filter(Boolean).join(' · '), stars: Math.max(0, Math.min(5, Number(it.rating) || 0)), body: it.text }
    if (name === 'faqs') return { mark: <Icon name="help" size={19} />, title: it.question, body: it.answer }
    if (name === 'products') return { mark: <Icon name="file" size={19} />, image: it.image, title: it.name, meta: [it.type, it.price].filter(Boolean).join(' · '), body: it.description }
    return { mark: <Icon name={it.icon || 'book'} size={19} />, title: it[schema.title], meta: it.age, body: it.description }
  }

  return (
    <div className="cl">
      <div className="cl-bar">
        <input type="search" value={find} onChange={e => setFind(e.target.value)} placeholder={`Search ${schema.label.toLowerCase()}`} aria-label={`Search ${schema.label}`} />
        {items && <span><b>{live}</b> on website · <b>{items.length - live}</b> hidden</span>}
        <button type="button" className="btn small" onClick={() => { setMsg(''); setEditing(blank()) }}>+ Add new</button>
      </div>
      {schema.help && <p className="help">{schema.help}</p>}
      {msg && <p className="ok">{msg}</p>}
      {!items ? <p>Loading…</p> : !items.length ? <p className="empty">Nothing here yet. Click “Add new”.</p> : !rows.length ? <p className="empty">Nothing matches your search.</p> : (
        <ul className="cl-grid">
          {rows.map(it => { const v = view(it, items.indexOf(it)); return (
            <li key={it.id}>
              <header>
                {v.image ? <img src={v.image} alt="" /> : <span className="cl-mark" aria-hidden="true">{v.mark}</span>}
                <div><b>{v.title || '(untitled)'}</b>{v.meta && <small>{v.meta}</small>}</div>
              </header>
              {v.stars > 0 && <div className="cl-stars" role="img" aria-label={`${v.stars} of 5 stars`}>{'★'.repeat(v.stars)}</div>}
              {v.body && <p>{v.body}</p>}
              {v.link && <a href={v.link} target="_blank" rel="noreferrer">Watch on Instagram <Icon name="external" size={14} /></a>}
              <footer>
                <span className={it.published ? 'on' : ''}>{it.published ? 'On website' : 'Hidden'}</span>
                <button type="button" onClick={() => edit(it)}>Edit</button>
                <button type="button" className="del" onClick={() => del(it)}>Delete</button>
              </footer>
            </li>
          ) })}
        </ul>
      )}
    </div>
  )
}
