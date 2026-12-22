'use client'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../Icon'
import { api, Card, Empty, Pill, fmtTime } from './ui'
import './Media.css'

export const bytes = n => (n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB')

function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null)
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    ref.current?.focus()
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="mm-bg" onClick={onClose}>
      <div className={`mm-modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref} onClick={e => e.stopPropagation()}>
        <header><h3>{title}</h3><button type="button" className="mm-x" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button></header>
        {children}
      </div>
    </div>
  )
}

async function uploadOne(file) {
  const fd = new FormData()
  fd.append('file', file)
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) fd.append('as', 'pdf')
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || (r.status === 413 ? 'File is too large for the server.' : 'Upload failed'))
  return d.url
}

function useMedia() {
  const [data, setData] = useState(null), [err, setErr] = useState('')
  const load = useCallback(async () => { try { setData(await api('/api/admin/media')); setErr('') } catch (e) { setErr(e.message) } }, [])
  useEffect(() => { load() }, [load])
  return { data, err, load }
}

function Dropzone({ onDone, accept = 'image/jpeg,image/png,image/webp,image/gif,application/pdf', label = 'Drag files here or click to upload' }) {
  const [busy, setBusy] = useState(''), [over, setOver] = useState(false), [errs, setErrs] = useState([])
  const input = useRef(null)
  async function run(files) {
    files = [...files]
    if (!files.length) return
    const bad = [], urls = []
    for (let i = 0; i < files.length; i++) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`)
      try { urls.push(await uploadOne(files[i])) } catch (e) { bad.push(`${files[i].name}: ${e.message}`) }
    }
    setBusy(''); setErrs(bad)
    onDone(urls)
  }
  return (
    <div>
      <div className={`mm-drop ${over ? 'over' : ''}`} role="button" tabIndex={0} aria-label={label}
        onClick={() => !busy && input.current?.click()}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), !busy && input.current?.click())}
        onDragOver={e => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
        onDrop={e => { e.preventDefault(); setOver(false); if (!busy) run(e.dataTransfer.files) }}>
        <Icon name="upload" size={26} />
        <b>{busy || label}</b>
        <small>JPG, PNG, WebP, GIF or PDF, up to 5 MB each.</small>
        <input ref={input} type="file" multiple hidden accept={accept} onChange={e => { run(e.target.files); e.target.value = '' }} />
      </div>
      {errs.length > 0 && <ul className="mm-errs" role="alert">{errs.map((x, i) => <li key={i}>{x}</li>)}</ul>}
    </div>
  )
}

export default function Media() {
  const { data, err, load } = useMedia()
  const [q, setQ] = useState(''), [sort, setSort] = useState('new'), [type, setType] = useState('all')
  const [confirm, setConfirm] = useState(null), [msg, setMsg] = useState(''), [copied, setCopied] = useState('')

  const items = useMemo(() => {
    let a = (data?.items || []).filter(i => (type === 'all' || i.type === type) && i.name.toLowerCase().includes(q.trim().toLowerCase()))
    const by = { new: (x, y) => y.modified.localeCompare(x.modified), old: (x, y) => x.modified.localeCompare(y.modified), big: (x, y) => y.size - x.size, name: (x, y) => x.name.localeCompare(y.name) }
    return [...a].sort(by[sort])
  }, [data, q, sort, type])

  async function copy(url) {
    const full = location.origin + url
    try { await navigator.clipboard.writeText(full) } catch {
      const t = document.createElement('textarea'); t.value = full; document.body.appendChild(t); t.select(); try { document.execCommand('copy') } catch {} t.remove()
    }
    setCopied(url); setTimeout(() => setCopied(c => (c === url ? '' : c)), 1500)
  }
  async function remove() {
    const it = confirm; setConfirm(null)
    try { await api('/api/admin/media?name=' + encodeURIComponent(it.name), 'DELETE'); setMsg('Deleted ' + it.name); load() } catch (e) { setMsg(e.message) }
  }
  const unused = (data?.items || []).filter(i => !i.usedIn.length)

  return (
    <div className="mm">
      <h2>Media library</h2>
      <Dropzone onDone={urls => { if (urls.length) setMsg(`Uploaded ${urls.length} file${urls.length > 1 ? 's' : ''}`); load() }} />
      <Card title="Files" action={data && <span className="mm-total">{data.items.length} files · {bytes(data.total)} used{unused.length ? ` · ${unused.length} unused` : ''}</span>}>
        <div className="mm-tools">
          <label className="mm-search"><Icon name="search" size={16} /><span className="sr">Search files</span><input type="search" placeholder="Search by file name" value={q} onChange={e => setQ(e.target.value)} /></label>
          <select aria-label="Filter by type" value={type} onChange={e => setType(e.target.value)}><option value="all">All types</option><option value="image">Images</option><option value="pdf">PDFs</option></select>
          <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="new">Newest first</option><option value="old">Oldest first</option><option value="big">Largest first</option><option value="name">Name</option></select>
        </div>
        <p className="mm-msg" role="status">{msg}</p>
        {err && <p className="err" role="alert">{err}</p>}
        {!data && !err && <p>Loading…</p>}
        {data && !items.length && <Empty>{data.items.length ? 'No files match your search.' : 'No uploads yet. Drop some files above.'}</Empty>}
        <ul className="mm-grid">
          {items.map(it => (
            <li key={it.name} className="mm-item">
              <a className="mm-thumb" href={it.url} target="_blank" rel="noreferrer" aria-label={'Open ' + it.name}>
                {it.type === 'image' ? <img src={it.url} alt="" loading="lazy" /> : <span className="mm-pdf"><Icon name="file" size={34} /><b>PDF</b></span>}
              </a>
              <div className="mm-meta">
                <span className="mm-name" title={it.name}>{it.name}</span>
                <small>{bytes(it.size)} · {fmtTime(it.modified)}</small>
                <span>{it.usedIn.length ? <Pill tone="green">In use: {it.usedIn.join(', ')}</Pill> : <Pill tone="gray">Unused</Pill>}</span>
              </div>
              <div className="mm-acts">
                <button type="button" className="btn small ghost" onClick={() => copy(it.url)}><Icon name={copied === it.url ? 'check' : 'copy'} size={14} /> {copied === it.url ? 'Copied' : 'Copy URL'}</button>
                <button type="button" className="btn small ghost mm-del" onClick={() => setConfirm(it)} aria-label={'Delete ' + it.name}><Icon name="trash" size={14} /> Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </Card>
      {confirm && (
        <Modal title="Delete file?" onClose={() => setConfirm(null)}>
          <p>{confirm.usedIn.length ? <><b>Warning:</b> this file is used in <b>{confirm.usedIn.join(', ')}</b>. Deleting it will leave broken images or links there.</> : 'This permanently deletes the file.'}</p>
          <p className="mm-name">{confirm.name}</p>
          <div className="mm-foot"><button type="button" className="btn small ghost" onClick={() => setConfirm(null)}>Cancel</button><button type="button" className="btn small mm-danger" onClick={remove}>{confirm.usedIn.length ? 'Delete anyway' : 'Delete'}</button></div>
        </Modal>
      )}
    </div>
  )
}

// Modal image picker: <MediaPicker onPick={url => ...} onClose={() => ...} />
export function MediaPicker({ onPick, onClose }) {
  const { data, err, load } = useMedia()
  const [q, setQ] = useState('')
  const imgs = (data?.items || []).filter(i => i.type === 'image' && i.name.includes(q.trim().toLowerCase()))
  return (
    <Modal title="Choose an image" onClose={onClose} wide>
      <Dropzone label="Upload new images" accept="image/jpeg,image/png,image/webp,image/gif" onDone={urls => { load(); if (urls.length === 1) onPick(urls[0]) }} />
      <label className="mm-search"><Icon name="search" size={16} /><span className="sr">Search images</span><input type="search" placeholder="Search" value={q} onChange={e => setQ(e.target.value)} /></label>
      {err && <p className="err" role="alert">{err}</p>}
      {!data && !err && <p>Loading…</p>}
      {data && !imgs.length && <Empty>No images found.</Empty>}
      <ul className="mm-grid mm-pick">
        {imgs.map(it => (
          <li key={it.name}><button type="button" className="mm-thumb" onClick={() => onPick(it.url)} aria-label={'Use ' + it.name}><img src={it.url} alt="" loading="lazy" /></button></li>
        ))}
      </ul>
    </Modal>
  )
}
