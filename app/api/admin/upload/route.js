import { NextResponse } from 'next/server'
import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { isAuthed, limited } from '@/lib/auth'
import { DATA_DIR } from '@/lib/dataDir'

export const dynamic = 'force-dynamic'
const MAX = 5 * 1024 * 1024

// Identify the real file type from its first bytes, never from the file name the browser sent.
function kind(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png'
  if (b.toString('ascii', 0, 4) === 'GIF8') return 'gif'
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (b.toString('ascii', 0, 5) === '%PDF-') return 'pdf'
  return null
}

export async function POST(req) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (limited('upload:' + (req.headers.get('x-forwarded-for') || 'local'), 40, 10 * 60 * 1000)) return NextResponse.json({ error: 'Too many uploads. Try again in a few minutes.' }, { status: 429 })
  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Choose a file.' }, { status: 400 })
  if (file.size > MAX) return NextResponse.json({ error: 'File is too large. Please use one under 5 MB.' }, { status: 400 })
  const buf = Buffer.from(await file.arrayBuffer())
  const ext = kind(buf)
  const wantsPdf = form.get('as') === 'pdf'
  if (!ext || (ext === 'pdf') !== wantsPdf) return NextResponse.json({ error: wantsPdf ? 'Only PDF files are allowed.' : 'Only JPG, PNG, WebP or GIF images are allowed.' }, { status: 400 })
  const name = crypto.randomBytes(12).toString('hex') + '.' + ext
  const dir = path.join(DATA_DIR, 'uploads')
  await fs.mkdir(dir, { recursive: true })
  await fs.writeFile(path.join(dir, name), buf)
  return NextResponse.json({ url: '/uploads/' + name })
}
