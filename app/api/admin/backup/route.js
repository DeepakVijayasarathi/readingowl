import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { isAuthed, limited } from '@/lib/auth'
import { DATA_DIR } from '@/lib/dataDir'
import { COLLECTIONS } from '@/lib/db'
import { writeZip, readZip } from '@/lib/zip'
import { logActivity, listActivity } from '@/lib/activity'

export const dynamic = 'force-dynamic'
const BACKUPS = path.join(DATA_DIR, 'backups')
const UPLOADS = path.join(DATA_DIR, 'uploads')
const MAX_ZIP = 20 * 1024 * 1024
const MAX_ENTRY = 10 * 1024 * 1024
const NAME_RE = /^[a-z0-9_-]{1,40}\.json$/
const NO = status => NextResponse.json({ error: status === 401 ? 'Unauthorized' : 'Too many requests. Try again in a few minutes.' }, { status })
const ip = req => req.headers.get('x-forwarded-for') || 'local'

async function dataFiles() {
  let names = []
  try { names = await fs.readdir(DATA_DIR) } catch {}
  const out = []
  for (const n of names) {
    if (!NAME_RE.test(n)) continue
    try { if ((await fs.stat(path.join(DATA_DIR, n))).isFile()) out.push(n) } catch {}
  }
  return out
}
async function allowed() {
  return new Set([...COLLECTIONS.map(c => c + '.json'), 'settings.json', 'activity.json', ...(await dataFiles())])
}
const count = v => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0)
async function readJson(name) {
  try { const t = await fs.readFile(path.join(DATA_DIR, name), 'utf8'); return { json: JSON.parse(t), size: Buffer.byteLength(t) } } catch { return null }
}
async function dirSize(dir) {
  let n = 0, files = 0
  try { for (const f of await fs.readdir(dir)) { try { const s = await fs.stat(path.join(dir, f)); if (s.isFile()) { n += s.size; files++ } } catch {} } } catch {}
  return { bytes: n, files }
}

async function health() {
  const collections = []
  for (const f of await dataFiles()) {
    const r = await readJson(f)
    const st = await fs.stat(path.join(DATA_DIR, f)).catch(() => null)
    collections.push({ file: f, size: r?.size ?? st?.size ?? 0, records: r ? count(r.json) : null, valid: !!r, modified: st?.mtime.toISOString() || null })
  }
  const act = (await listActivity()).find(a => a.type === 'backup' || a.type === 'restore')
  let lastFile = null
  try {
    for (const f of await fs.readdir(BACKUPS)) { const s = await fs.stat(path.join(BACKUPS, f)); if (!lastFile || s.mtime > lastFile) lastFile = s.mtime }
  } catch {}
  const times = [act?.at, lastFile?.toISOString()].filter(Boolean).sort()
  const site = (process.env.SITE_URL || '').replace(/\/+$/, '')
  return {
    node: process.version,
    platform: process.platform,
    dataDir: path.basename(DATA_DIR),
    collections,
    uploads: await dirSize(UPLOADS),
    backups: await dirSize(BACKUPS),
    lastBackup: times[times.length - 1] || null,
    checks: [
      { label: 'ADMIN_PASSWORD is set', ok: !!process.env.ADMIN_PASSWORD },
      { label: 'SESSION_SECRET is set', ok: !!process.env.SESSION_SECRET && process.env.SESSION_SECRET !== 'change-me-in-env' },
      { label: 'SITE_URL is https://readingowl.net', ok: site === 'https://readingowl.net', note: site ? undefined : 'not set' },
      { label: 'Data stored on a custom data folder', ok: !!process.env.READINGOWL_DATA_DIR },
      { label: 'Production mode', ok: process.env.NODE_ENV === 'production' },
    ],
  }
}

export async function GET(req) {
  if (!(await isAuthed())) return NO(401)
  const q = new URL(req.url).searchParams
  if (q.get('view') === 'health') return NextResponse.json(await health())
  if (q.get('view') === 'activity') return NextResponse.json({ items: await listActivity(200) })
  if (limited('backup:' + ip(req), 20, 10 * 60 * 1000)) return NO(429)
  const withUploads = q.get('uploads') === '1'
  const entries = []
  for (const f of await dataFiles()) {
    try { entries.push({ name: f, data: await fs.readFile(path.join(DATA_DIR, f)) }) } catch {}
  }
  if (withUploads) {
    try {
      for (const f of await fs.readdir(UPLOADS)) {
        if (!/^[a-f0-9]{24}\.(jpg|png|gif|webp|pdf)$/.test(f)) continue
        try { entries.push({ name: 'uploads/' + f, data: await fs.readFile(path.join(UPLOADS, f)) }) } catch {}
      }
    } catch {}
  }
  const zip = writeZip(entries)
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16)
  await logActivity('backup', `Downloaded backup (${entries.length} files${withUploads ? ', with uploads' : ''})`)
  return new Response(zip, { headers: {
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="readingowl-backup-${stamp}${withUploads ? '-with-uploads' : ''}.zip"`,
    'Content-Length': String(zip.length), 'Cache-Control': 'no-store',
  } })
}

// POST multipart: file=<zip>, apply=1 to really restore (otherwise preview only).
export async function POST(req) {
  if (!(await isAuthed())) return NO(401)
  if (limited('restore:' + ip(req), 15, 10 * 60 * 1000)) return NO(429)
  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Choose a backup zip file.' }, { status: 400 })
  if (file.size > MAX_ZIP) return NextResponse.json({ error: 'Backup zip is too large (20 MB max).' }, { status: 400 })
  const buf = Buffer.from(await file.arrayBuffer())
  if (buf.length < 22 || buf.readUInt32LE(0) !== 0x04034b50) return NextResponse.json({ error: 'That is not a zip file.' }, { status: 400 })
  let entries
  try { entries = readZip(buf, { maxEntries: 60, maxEntryBytes: MAX_ENTRY, maxTotalBytes: 30 * 1024 * 1024 }) } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }) }
  // uploads/ entries are ignored by restore (images are not part of a data restore)
  entries = entries.filter(e => !e.name.startsWith('uploads/'))
  if (!entries.length) return NextResponse.json({ error: 'The zip contains no data files.' }, { status: 400 })
  const ok = await allowed()
  const seen = new Set(), plan = []
  for (const e of entries) {
    if (!NAME_RE.test(e.name) || !ok.has(e.name)) return NextResponse.json({ error: `Unknown or unsafe file in zip: ${e.name.slice(0, 60)}` }, { status: 400 })
    if (seen.has(e.name)) return NextResponse.json({ error: `Duplicate file in zip: ${e.name}` }, { status: 400 })
    seen.add(e.name)
    let json
    try { json = JSON.parse(e.data.toString('utf8')) } catch { return NextResponse.json({ error: `${e.name} is not valid JSON.` }, { status: 400 }) }
    if (json === null || typeof json !== 'object') return NextResponse.json({ error: `${e.name} must contain a list or an object.` }, { status: 400 })
    const cur = await readJson(e.name)
    if (cur && Array.isArray(cur.json) !== Array.isArray(json)) return NextResponse.json({ error: `${e.name} has a different structure from the current data.` }, { status: 400 })
    plan.push({ name: e.name, data: e.data, records: count(json), current: cur ? count(cur.json) : null, size: e.data.length })
  }
  const summary = plan.map(p => ({ file: p.name, records: p.records, current: p.current, size: p.size, status: p.current === null ? 'new' : 'replace' }))
  if (form.get('apply') !== '1') return NextResponse.json({ preview: true, files: summary })

  // 1. automatic pre-restore backup of every current data file
  const current = []
  for (const f of await dataFiles()) { try { current.push({ name: f, data: await fs.readFile(path.join(DATA_DIR, f)) }) } catch {} }
  let backupName = null
  try {
    await fs.mkdir(BACKUPS, { recursive: true })
    backupName = 'pre-restore-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip'
    await fs.writeFile(path.join(BACKUPS, backupName), writeZip(current))
    const old = (await fs.readdir(BACKUPS)).filter(n => /^pre-restore-.*\.zip$/.test(n)).sort()
    for (const n of old.slice(0, -15)) await fs.unlink(path.join(BACKUPS, n)).catch(() => {})
  } catch { return NextResponse.json({ error: 'Could not create the safety backup, so nothing was restored.' }, { status: 500 }) }

  // 2. stage all files, then rename into place
  const staged = []
  try {
    for (const p of plan) {
      const tmp = path.join(DATA_DIR, p.name + '.restore.tmp')
      await fs.writeFile(tmp, p.data)
      staged.push([tmp, path.join(DATA_DIR, p.name)])
    }
    for (const [tmp, dest] of staged) await fs.rename(tmp, dest)
  } catch {
    for (const [tmp] of staged) await fs.unlink(tmp).catch(() => {})
    return NextResponse.json({ error: 'Restore failed part-way. Use the safety backup in the backups folder.' }, { status: 500 })
  }
  await logActivity('restore', `Restored ${plan.length} data files (safety backup ${backupName})`)
  return NextResponse.json({ ok: true, files: summary, safetyBackup: backupName })
}
