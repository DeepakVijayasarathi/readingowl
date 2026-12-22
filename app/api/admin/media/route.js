import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { isAuthed, limited } from '@/lib/auth'
import { DATA_DIR } from '@/lib/dataDir'
import { logActivity } from '@/lib/activity'

export const dynamic = 'force-dynamic'
const UPLOADS = path.join(DATA_DIR, 'uploads')
const NAME_RE = /^[a-f0-9]{24}\.(jpg|png|gif|webp|pdf)$/
const TYPES = { jpg: 'image', png: 'image', gif: 'image', webp: 'image', pdf: 'pdf' }

async function usageMap() {
  const used = {}
  let files = []
  try { files = (await fs.readdir(DATA_DIR)).filter(f => /\.(json|ndjson)$/.test(f) && f !== 'activity.json') } catch {}
  for (const f of files) {
    let txt = ''
    try { txt = await fs.readFile(path.join(DATA_DIR, f), 'utf8') } catch { continue }
    const re = /\/uploads\/([a-f0-9]{24}\.(?:jpg|png|gif|webp|pdf))/g
    let m
    while ((m = re.exec(txt))) {
      const label = f.replace(/\.(n?json)$/, '')
      ;(used[m[1]] ||= new Set()).add(label)
    }
  }
  return used
}

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const used = await usageMap()
  let names = []
  try { names = await fs.readdir(UPLOADS) } catch {}
  const items = []
  for (const name of names) {
    if (!NAME_RE.test(name)) continue
    try {
      const st = await fs.stat(path.join(UPLOADS, name))
      if (!st.isFile()) continue
      items.push({ name, url: '/uploads/' + name, size: st.size, modified: st.mtime.toISOString(), type: TYPES[name.split('.')[1]], usedIn: [...(used[name] || [])] })
    } catch {}
  }
  items.sort((a, b) => b.modified.localeCompare(a.modified))
  return NextResponse.json({ items, total: items.reduce((n, i) => n + i.size, 0) })
}

export async function DELETE(req) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (limited('media-del:' + (req.headers.get('x-forwarded-for') || 'local'), 120, 10 * 60 * 1000)) return NextResponse.json({ error: 'Too many requests.' }, { status: 429 })
  const name = new URL(req.url).searchParams.get('name') || ''
  if (!NAME_RE.test(name)) return NextResponse.json({ error: 'Invalid file name.' }, { status: 400 })
  const file = path.join(UPLOADS, name)
  if (path.dirname(file) !== UPLOADS) return NextResponse.json({ error: 'Invalid file name.' }, { status: 400 })
  try {
    const st = await fs.lstat(file)
    if (!st.isFile()) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    await fs.unlink(file)
  } catch { return NextResponse.json({ error: 'Not found' }, { status: 404 }) }
  await logActivity('media', 'Deleted upload ' + name)
  return NextResponse.json({ ok: true })
}
