import { NextResponse } from 'next/server'
import fs from 'fs/promises'
import path from 'path'
import { isAuthed } from '@/lib/auth'
import { list, update, remove } from '@/lib/db'
import { RESUME_DIR, APPLICATION_STATUSES } from '@/lib/resumes'

export const dynamic = 'force-dynamic'
const no = (error, status) => NextResponse.json({ error }, { status })
const find = async id => (await list('applications')).find(a => a.id === id)
const fileOf = a => path.join(RESUME_DIR, path.basename(a.resume || ''))

// Download the resume
export async function GET(_req, { params }) {
  if (!(await isAuthed())) return no('Unauthorized', 401)
  const a = await find((await params).id)
  const buf = a && a.resume ? await fs.readFile(fileOf(a)).catch(() => null) : null
  if (!buf) return no('Resume not found', 404)
  const who = a.name.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'applicant'
  return new Response(buf, { headers: {
    'Content-Type': 'application/octet-stream', 'Content-Disposition': `attachment; filename="resume-${who}${path.extname(a.resume)}"`,
    'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store',
  } })
}
export async function PUT(req, { params }) {
  if (!(await isAuthed())) return no('Unauthorized', 401)
  const b = await req.json().catch(() => ({}))
  if (!APPLICATION_STATUSES.includes(b.status)) return no('Unknown status', 400)
  const item = await update('applications', (await params).id, { status: b.status, notes: String(b.notes || '').slice(0, 2000) })
  return item ? NextResponse.json(item) : no('Not found', 404)
}
export async function DELETE(_req, { params }) {
  if (!(await isAuthed())) return no('Unauthorized', 401)
  const a = await find((await params).id)
  if (!a) return no('Not found', 404)
  if (a.resume) await fs.rm(fileOf(a), { force: true })
  await remove('applications', a.id)
  return NextResponse.json({ ok: true })
}
