'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../Icon'
import { fieldErrors } from '@/lib/schema'
import { api, Field } from './ui'
import './Collection.css'

// Small inline SVG icons that Icon.js does not provide.
const PATHS = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
  trash: <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
  grip: <path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" strokeWidth="3" />,
  up: <path d="M6 14l6-6 6 6" />,
  down: <path d="M6 10l6 6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeoff: <><path d="M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.4 7.6A16.6 16.6 0 0 0 2 12s3.6 6 10 6c1.5 0 2.8-.3 4-.8" /></>,
}
const Ico = ({ n, size = 16 }) => (
  <svg className="i" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{PATHS[n]}</svg>
)

const SECOND = ['category', 'type', 'url', 'location', 'date', 'price', 'age', 'source']
const cleanForCheck = (fields, data) => Object.fromEntries(fields.filter(f => f.k).map(f => [f.k, typeof data[f.k] === 'string' ? data[f.k].trim() : data[f.k]]))
const rank = it => (typeof it.order === 'number' ? it.order : 0)

export default function Collection({ name, schema, onPickImage }) {
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null)
  const [base, setBase] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [errs, setErrs] = useState({})
  const [q, setQ] = useState('')
  const [sort, setSort] = useState(null) // { k, dir } or null = manual order
  const [sel, setSel] = useState(() => new Set())
  const [busy, setBusy] = useState(false)
  const [dragId, setDragId] = useState(null)
  const [overId, setOverId] = useState(null)
  const focusMove = useRef(null)
  const allRef = useRef(null)

  const hasPub = schema.fields.some(f => f.k === 'published' && f.t === 'bool')
  const hasOrder = schema.fields.some(f => f.k === 'order')
  const imageField = schema.fields.find(f => f.t === 'image')
  const dirty = !!editing && JSON.stringify(editing) !== base

  const load = useCallback(() => api(`/api/admin/${name}`).then(setItems).catch(e => setErr(e.message)), [name])
  useEffect(() => { setItems(null); setEditing(null); setMsg(''); setErr(''); setErrs({}); setQ(''); setSort(null); setSel(new Set()); load() }, [load])

  // Warn before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const h = e => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const blank = () => Object.fromEntries(schema.fields.map(f => [f.k, f.d ?? (f.t === 'bool' ? false : '')]))
  function openEditor(obj) {
    setMsg(''); setErr(''); setErrs({}); setEditing(obj); setBase(JSON.stringify(obj))
  }
  function closeEditor() {
    if (dirty && !confirm('You have unsaved changes. Discard them and close the form?')) return
    setEditing(null); setErrs({}); setErr('')
  }

  async function save(e) {
    e.preventDefault(); setErr(''); setMsg('')
    const { id, createdAt, updatedAt, ...data } = editing
    const found = fieldErrors(schema.fields, cleanForCheck(schema.fields, data))
    if (Object.keys(found).length) {
      setErrs(found); setErr(`Please fix ${Object.keys(found).length} field${Object.keys(found).length > 1 ? 's' : ''} below.`)
      const first = schema.fields.find(f => found[f.k])
      if (first) setTimeout(() => document.getElementById('f_' + first.k)?.focus(), 0)
      return
    }
    setBusy(true)
    try {
      if (id) await api(`/api/admin/${name}/${id}`, 'PUT', data); else await api(`/api/admin/${name}`, 'POST', data)
      setEditing(null); setErrs({}); await load(); setMsg('Saved')
    } catch (er) {
      setErr(er.message)
      if (er.fields) setErrs(er.fields)
    } finally { setBusy(false) }
  }

  async function run(fn, okMsg) {
    setBusy(true); setErr(''); setMsg('')
    try { await fn(); if (okMsg) setMsg(okMsg) } catch (er) { setErr(er.message); await load() } finally { setBusy(false) }
  }
  const bulk = (action, ids) => api(`/api/admin/${name}/bulk`, 'POST', { action, ids })
  const label = it => it[schema.title] || '(untitled)'

  const del = it => confirm(`Delete "${label(it)}"? This cannot be undone.`) && run(async () => {
    await api(`/api/admin/${name}/${it.id}`, 'DELETE'); setSel(s => { const n = new Set(s); n.delete(it.id); return n }); await load()
  }, 'Deleted')

  const dup = it => run(async () => {
    const data = {}
    for (const f of schema.fields) if (it[f.k] !== undefined) data[f.k] = it[f.k]
    const t = schema.title, tf = schema.fields.find(f => f.k === t)
    data[t] = `${data[t] || ''} (copy)`.slice(0, tf?.max || 600)
    if ('slug' in data) data.slug = ''
    if (hasPub) data.published = false
    if (hasOrder) data.order = Math.max(0, ...(items || []).map(rank)) + 1
    await api(`/api/admin/${name}`, 'POST', data); await load()
  }, 'Duplicated as a hidden copy. Edit it, then publish.')

  const toggle = it => run(async () => {
    const next = !it.published
    setItems(list => list.map(x => x.id === it.id ? { ...x, published: next } : x))
    await bulk(next ? 'publish' : 'unpublish', [it.id])
  }, `"${label(it)}" is now ${it.published ? 'hidden' : 'visible'}`)

  const selIds = [...sel]
  const bulkPub = pub => run(async () => { await bulk(pub ? 'publish' : 'unpublish', selIds); await load(); setSel(new Set()) }, `${selIds.length} item${selIds.length > 1 ? 's' : ''} ${pub ? 'published' : 'hidden'}`)
  const bulkDel = () => confirm(`Delete ${selIds.length} selected item${selIds.length > 1 ? 's' : ''}? This cannot be undone.`) && run(async () => { await bulk('delete', selIds); await load(); setSel(new Set()) }, `${selIds.length} deleted`)

  // View: filter + sort. Manual order = server order (same as the public site).
  const view = useMemo(() => {
    if (!items) return []
    const needle = q.trim().toLowerCase()
    let rows = needle ? items.filter(it => schema.fields.some(f => f.t !== 'bool' && String(it[f.k] ?? '').toLowerCase().includes(needle))) : items
    if (sort) {
      const get = { title: it => String(it[schema.title] || '').toLowerCase(), order: rank, status: it => (it.published ? 1 : 0), updated: it => it.updatedAt || it.createdAt || '' }[sort.k]
      rows = [...rows].sort((a, b) => { const x = get(a), y = get(b); return (x < y ? -1 : x > y ? 1 : 0) * (sort.dir === 'asc' ? 1 : -1) })
    }
    return rows
  }, [items, q, sort, schema])

  const canReorder = hasOrder && !q.trim() && !sort && !busy && (items?.length || 0) > 1
  const cycle = k => setSort(s => (!s || s.k !== k ? { k, dir: 'asc' } : s.dir === 'asc' ? { k, dir: 'desc' } : null))
  const ariaSort = k => (sort?.k === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none')

  async function persistOrder(next, announce) {
    const prev = items
    setItems(next.map((x, i) => ({ ...x, order: i + 1 })))
    setBusy(true); setErr('')
    try { await bulk('reorder', next.map(x => x.id)); setMsg(announce) } catch (er) { setItems(prev); setErr(er.message) } finally { setBusy(false) }
  }
  function moveTo(from, to) {
    if (from === to || from < 0 || to < 0) return
    const next = [...items]; const [m] = next.splice(from, 1); next.splice(to, 0, m)
    return next
  }
  function onDrop(e, id) {
    e.preventDefault()
    const from = items.findIndex(x => x.id === dragId), to = items.findIndex(x => x.id === id)
    setDragId(null); setOverId(null)
    const next = moveTo(from, to)
    if (next) persistOrder(next, `Moved "${label(items[from])}" to position ${to + 1} of ${items.length}`)
  }
  function step(it, dir) {
    const from = items.findIndex(x => x.id === it.id), to = from + dir
    if (to < 0 || to >= items.length) return
    focusMove.current = `${it.id}:${dir}`
    persistOrder(moveTo(from, to), `Moved "${label(it)}" to position ${to + 1} of ${items.length}`)
  }
  useEffect(() => {
    const f = focusMove.current; if (!f || busy) return
    focusMove.current = null
    const [id, dir] = f.split(':')
    const el = document.querySelector(`[data-move="${id}:${dir}"]:not(:disabled)`) || document.querySelector(`[data-move="${id}:${-dir}"]:not(:disabled)`)
    el?.focus()
  }, [items, busy])

  const allOn = view.length > 0 && view.every(it => sel.has(it.id))
  const someOn = view.some(it => sel.has(it.id))
  useEffect(() => { if (allRef.current) allRef.current.indeterminate = someOn && !allOn }, [someOn, allOn])
  const toggleAll = () => setSel(s => { const n = new Set(s); view.forEach(it => (allOn ? n.delete(it.id) : n.add(it.id))); return n })
  const toggleOne = id => setSel(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const status = <div className="cm-status" aria-live="polite" role="status">{msg}</div>

  if (editing) return (
    <form className="adm-form cm-form" onSubmit={save} noValidate>
      <h2>{editing.id ? 'Edit' : 'Add'} · {schema.label}{dirty && <span className="cm-dirty"> (unsaved changes)</span>}</h2>
      <p className="cm-reqnote"><span className="req">*</span> marks a required field</p>
      {schema.fields.map(f => <Field key={f.k} f={f} value={editing[f.k]} error={errs[f.k]} onPickImage={onPickImage} onChange={v => { setEditing({ ...editing, [f.k]: v }); if (errs[f.k]) setErrs(({ [f.k]: _, ...rest }) => rest) }} />)}
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row cm-actions"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="btn ghost" onClick={closeEditor}>Cancel</button></div>
    </form>
  )

  const total = items?.length || 0
  return (
    <div className="cm">
      <div className="adm-bar">
        <div className="cm-search">
          <Ico n="search" size={16} />
          <input type="search" aria-label={`Search ${schema.label}`} placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <button className="btn small" onClick={() => openEditor(blank())}><Ico n="plus" size={14} /> Add new</button>
      </div>
      {schema.help && <p className="help">{schema.help}</p>}
      {status}
      {err && <p className="err" role="alert">{err}</p>}

      {sel.size > 0 && (
        <div className="cm-bulk" role="toolbar" aria-label="Bulk actions">
          <b>{sel.size} selected</b>
          {hasPub && <button className="btn small ghost" disabled={busy} onClick={() => bulkPub(true)}><Ico n="eye" /> Publish</button>}
          {hasPub && <button className="btn small ghost" disabled={busy} onClick={() => bulkPub(false)}><Ico n="eyeoff" /> Unpublish</button>}
          <button className="btn small danger" disabled={busy} onClick={bulkDel}><Ico n="trash" /> Delete</button>
          <button className="btn small ghost" onClick={() => setSel(new Set())}>Clear</button>
        </div>
      )}

      {!items ? <p>Loading…</p> : !total ? <p className="empty">Nothing here yet. Click “Add new”.</p> : (
        <>
          <p className="cm-count">
            {view.length === total ? `${total} item${total > 1 ? 's' : ''}` : `${view.length} of ${total} shown`}
            {hasOrder && total > 1 && (canReorder ? ' · drag a row by its handle, or use the arrow buttons, to reorder' : q.trim() || sort ? ' · clear search and sorting to reorder' : '')}
          </p>
          {!view.length ? <p className="empty">No matches for “{q}”.</p> : (
            <div className="cm-wrap">
              <table className="cm-tbl">
                <thead>
                  <tr>
                    <th className="cm-c-sel"><input ref={allRef} type="checkbox" checked={allOn} onChange={toggleAll} aria-label="Select all shown" /></th>
                    {hasOrder && <th className="cm-c-move"><span className="sr-only">Reorder</span></th>}
                    <th aria-sort={ariaSort('title')}><button type="button" className="cm-sort" onClick={() => cycle('title')}>{schema.fields.find(f => f.k === schema.title)?.l || 'Title'}{sort?.k === 'title' && <Ico n={sort.dir === 'asc' ? 'up' : 'down'} size={12} />}</button></th>
                    {hasOrder && <th className="cm-c-ord" aria-sort={ariaSort('order')}><button type="button" className="cm-sort" onClick={() => cycle('order')}>Order{sort?.k === 'order' && <Ico n={sort.dir === 'asc' ? 'up' : 'down'} size={12} />}</button></th>}
                    {hasPub && <th className="cm-c-pub" aria-sort={ariaSort('status')}><button type="button" className="cm-sort" onClick={() => cycle('status')}>Visible{sort?.k === 'status' && <Ico n={sort.dir === 'asc' ? 'up' : 'down'} size={12} />}</button></th>}
                    <th className="cm-c-upd" aria-sort={ariaSort('updated')}><button type="button" className="cm-sort" onClick={() => cycle('updated')}>Updated{sort?.k === 'updated' && <Ico n={sort.dir === 'asc' ? 'up' : 'down'} size={12} />}</button></th>
                    <th className="cm-c-act"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {view.map(it => {
                    const idx = items.findIndex(x => x.id === it.id)
                    const second = SECOND.map(k => it[k]).filter(Boolean).join(' · ').slice(0, 90)
                    return (
                      <tr key={it.id}
                        className={`${sel.has(it.id) ? 'is-sel' : ''} ${dragId === it.id ? 'is-drag' : ''} ${overId === it.id && dragId !== it.id ? 'is-over' : ''}`}
                        draggable={canReorder} onDragStart={e => { setDragId(it.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', it.id) }}
                        onDragOver={e => { if (dragId) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setOverId(it.id) } }}
                        onDrop={e => dragId && onDrop(e, it.id)} onDragEnd={() => { setDragId(null); setOverId(null) }}>
                        <td className="cm-c-sel"><input type="checkbox" checked={sel.has(it.id)} onChange={() => toggleOne(it.id)} aria-label={`Select ${label(it)}`} /></td>
                        {hasOrder && (
                          <td className="cm-c-move">
                            <span className={`cm-grip${canReorder ? '' : ' off'}`} aria-hidden="true"><Ico n="grip" /></span>
                            <button type="button" className="cm-ib" data-move={`${it.id}:-1`} disabled={!canReorder || idx === 0} onClick={() => step(it, -1)} aria-label={`Move ${label(it)} up`}><Ico n="up" /></button>
                            <button type="button" className="cm-ib" data-move={`${it.id}:1`} disabled={!canReorder || idx === total - 1} onClick={() => step(it, 1)} aria-label={`Move ${label(it)} down`}><Ico n="down" /></button>
                          </td>
                        )}
                        <td className="cm-c-title">
                          <div className="cm-title">
                            {imageField && (it[imageField.k] ? <img className="cm-thumb" src={it[imageField.k]} alt="" loading="lazy" /> : <span className="cm-thumb none"><Icon name="image" size={16} /></span>)}
                            <div><b>{label(it)}</b>{hasPub && !it.published && <span className="pill gray cm-hid">hidden</span>}{second && <small>{second}</small>}</div>
                          </div>
                        </td>
                        {hasOrder && <td className="cm-c-ord">{idx + 1}</td>}
                        {hasPub && (
                          <td className="cm-c-pub">
                            <button type="button" role="switch" aria-checked={!!it.published} className={`cm-sw${it.published ? ' on' : ''}`} disabled={busy} onClick={() => toggle(it)} aria-label={`${it.published ? 'Hide' : 'Show'} ${label(it)} on website`}><i /></button>
                          </td>
                        )}
                        <td className="cm-c-upd">{(it.updatedAt || it.createdAt || '').slice(0, 10)}</td>
                        <td className="cm-c-act">
                          <button type="button" className="cm-ib" onClick={() => openEditor({ ...blank(), ...it })} aria-label={`Edit ${label(it)}`} title="Edit"><Icon name="pencil" size={16} /></button>
                          <button type="button" className="cm-ib" disabled={busy} onClick={() => dup(it)} aria-label={`Duplicate ${label(it)}`} title="Duplicate"><Ico n="copy" /></button>
                          <button type="button" className="cm-ib danger" disabled={busy} onClick={() => del(it)} aria-label={`Delete ${label(it)}`} title="Delete"><Ico n="trash" /></button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
