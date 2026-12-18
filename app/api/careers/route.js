import { NextResponse } from 'next/server'
import crypto from 'crypto'
import fs from 'fs/promises'
import path from 'path'
import { create } from '@/lib/db'
import { limited } from '@/lib/auth'
import { clientIp } from '@/lib/analytics'
import { RESUME_DIR, RESUME_MAX, resumeKind } from '@/lib/resumes'

export const dynamic = 'force-dynamic'
const fail = (error, status = 400) => NextResponse.json({ error }, { status })

export async function POST(req) {
  const ip = clientIp(req.headers) || 'local'
  if (limited('careers:' + ip, 5, 10 * 60 * 1000) || limited('careers:all', 60, 60 * 60 * 1000)) return fail('Too many requests. Please try later.', 429)
  if (Number(req.headers.get('content-length') || 0) > RESUME_MAX + 100 * 1024) return fail('Your resume is too large. Please use a file under 5 MB.', 413)

  const form = await req.formData().catch(() => null)
  if (!form) return fail('Something went wrong. Please try again.')
  const text = (k, n) => { const v = form.get(k); return typeof v === 'string' ? v.trim().slice(0, n) : '' }
  if (text('website', 100)) return NextResponse.json({ ok: true }) // honeypot

  const a = { name: text('name', 100), phone: text('phone', 30), email: text('email', 120), role: text('role', 80), message: text('message', 2000) }
  if (!a.name || !a.phone || !/^\S+@\S+\.\S+$/.test(a.email)) return fail('Please add your name, phone number and a valid email.')
  if (!text('consent', 10)) return fail('Please tick the box so we can keep your details.')

  const file = form.get('resume')
  if (!file || typeof file === 'string' || !file.size) return fail('Please attach your resume.')
  if (file.size > RESUME_MAX) return fail('Your resume is too large. Please use a file under 5 MB.', 413)
  const buf = Buffer.from(await file.arrayBuffer())
  const ext = resumeKind(buf, file.name)
  if (!ext) return fail('Please upload your resume as a PDF or Word file.')

  const resume = crypto.randomBytes(16).toString('hex') + '.' + ext
  await fs.mkdir(RESUME_DIR, { recursive: true })
  await fs.writeFile(path.join(RESUME_DIR, resume), buf)
  await create('applications', { ...a, resume, status: 'new' })
  return NextResponse.json({ ok: true })
}
