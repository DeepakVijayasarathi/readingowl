'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from '../Icon'
import { api, Card, Empty, Pill, fmtTime, ago } from './ui'
import './System.css'

const bytes = n => (n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB')
const TONE = { login: 'blue', backup: 'green', restore: 'amber', media: 'purple' }

function Health({ h, err }) {
  if (err) return <p className="err" role="alert">{err}</p>
  if (!h) return <p>Loading…</p>
  return (
    <>
      <dl className="sy-facts">
        <div><dt>Node</dt><dd>{h.node}</dd></div>
        <div><dt>Data folder</dt><dd>{h.dataDir}</dd></div>
        <div><dt>Uploads</dt><dd>{h.uploads.files} {h.uploads.files === 1 ? 'file' : 'files'} · {bytes(h.uploads.bytes)}</dd></div>
        <div><dt>Safety backups</dt><dd>{h.backups.files} · {bytes(h.backups.bytes)}</dd></div>
        <div><dt>Last backup</dt><dd>{h.lastBackup ? `${fmtTime(h.lastBackup)} (${ago(h.lastBackup)})` : 'Never'}</dd></div>
      </dl>
      <h5>Environment checks</h5>
      <ul className="sy-checks">{h.checks.map(c => <li key={c.label}><Pill tone={c.ok ? 'green' : 'amber'}>{c.ok ? 'OK' : 'Check'}</Pill> {c.label}{c.note ? ` (${c.note})` : ''}</li>)}</ul>
      <h5>Data files</h5>
      <div className="sy-scroll">
        <table className="sy-table"><thead><tr><th>File</th><th>Records</th><th>Size</th><th>Updated</th></tr></thead>
          <tbody>{h.collections.map(c => <tr key={c.file}><td>{c.file}</td><td>{c.valid ? c.records : <Pill tone="red">Invalid JSON</Pill>}</td><td>{bytes(c.size)}</td><td>{c.modified ? ago(c.modified) : '—'}</td></tr>)}</tbody></table>
      </div>
    </>
  )
}

function Restore({ onDone }) {
  const [file, setFile] = useState(null), [plan, setPlan] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState(''), [ok, setOk] = useState('')
  const input = useRef(null)
  const send = async apply => {
    const fd = new FormData(); fd.append('file', file); if (apply) fd.append('apply', '1')
    const r = await fetch('/api/admin/backup', { method: 'POST', body: fd })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(d.error || (r.status === 413 ? 'File is too large for the server.' : 'Request failed'))
    return d
  }
  async function preview(e) {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    setFile(f); setPlan(null); setErr(''); setOk(''); setBusy(true)
    try {
      const fd = new FormData(); fd.append('file', f)
      const r = await fetch('/api/admin/backup', { method: 'POST', body: fd })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(d.error || 'Could not read the zip')
      setPlan(d.files)
    } catch (x) { setErr(x.message); setFile(null) } finally { setBusy(false) }
  }
  async function apply() {
    setBusy(true); setErr('')
    try { const d = await send(true); setOk(`Restored ${d.files.length} files. A safety copy of the previous data was saved as ${d.safetyBackup}.`); setPlan(null); setFile(null); onDone() } catch (x) { setErr(x.message) } finally { setBusy(false) }
  }
  return (
    <div>
      <p className="hint">Upload a zip made by this page. Only known data files are accepted. Current data is backed up automatically before anything is replaced.</p>
      <button type="button" className="btn small ghost" onClick={() => input.current?.click()} disabled={busy}><Icon name="upload" size={14} /> {busy && !plan ? 'Checking…' : 'Choose backup zip'}</button>
      <input ref={input} type="file" accept=".zip,application/zip" hidden onChange={preview} />
      {err && <p className="err" role="alert">{err}</p>}
      {ok && <p className="sy-ok" role="status">{ok}</p>}
      {plan && (
        <div className="sy-plan">
          <h5>Review changes from {file.name}</h5>
          <div className="sy-scroll"><table className="sy-table"><thead><tr><th>File</th><th>Now</th><th>After restore</th><th>Action</th></tr></thead>
            <tbody>{plan.map(p => <tr key={p.file}><td>{p.file}</td><td>{p.current ?? '—'}</td><td>{p.records}</td><td><Pill tone={p.status === 'new' ? 'blue' : 'amber'}>{p.status === 'new' ? 'Add' : 'Replace'}</Pill></td></tr>)}</tbody></table></div>
          <p className="hint">Numbers are records per file. Files not in the zip stay as they are.</p>
          <div className="row"><button type="button" className="btn small" onClick={apply} disabled={busy}>{busy ? 'Restoring…' : 'Confirm restore'}</button><button type="button" className="btn small ghost" onClick={() => { setPlan(null); setFile(null) }} disabled={busy}>Cancel</button></div>
        </div>
      )}
    </div>
  )
}

export default function System() {
  const [h, setH] = useState(null), [herr, setHerr] = useState(''), [acts, setActs] = useState(null), [aerr, setAerr] = useState('')
  const [type, setType] = useState('all')
  const load = useCallback(() => {
    api('/api/admin/backup?view=health').then(d => { setH(d); setHerr('') }).catch(e => setHerr(e.message))
    api('/api/admin/backup?view=activity').then(d => { setActs(d.items); setAerr('') }).catch(e => setAerr(e.message))
  }, [])
  useEffect(() => { load() }, [load])
  const shown = (acts || []).filter(a => type === 'all' || a.type === type)
  return (
    <div className="sy">
      <Card title="Backup">
        <p className="hint">Download all your content (posts, programs, reviews, settings, enquiries and more) as one zip. Resumes are never included.</p>
        <div className="row sy-wrap">
          <a className="btn small" href="/api/admin/backup" onClick={() => setTimeout(load, 1500)}><Icon name="download" size={14} /> Download data backup</a>
          <a className="btn small ghost" href="/api/admin/backup?uploads=1" onClick={() => setTimeout(load, 2500)}><Icon name="download" size={14} /> Include uploaded images</a>
        </div>
      </Card>
      <Card title="Restore"><Restore onDone={load} /></Card>
      <Card title="System health" action={<button type="button" className="btn small ghost" onClick={load}>Refresh</button>}><Health h={h} err={herr} /></Card>
      <Card title="Activity log" action={<select aria-label="Filter activity" value={type} onChange={e => setType(e.target.value)}><option value="all">All</option><option value="login">Logins</option><option value="backup">Backups</option><option value="restore">Restores</option><option value="media">Media</option></select>}>
        {aerr && <p className="err" role="alert">{aerr}</p>}
        {acts && !shown.length && <Empty>No activity yet.</Empty>}
        <ul className="sy-log">{shown.map((a, i) => <li key={a.at + i}><Pill tone={TONE[a.type] || 'gray'}>{a.type}</Pill><span>{a.text}</span><time dateTime={a.at} title={a.at}>{fmtTime(a.at)}</time></li>)}</ul>
      </Card>
    </div>
  )
}
