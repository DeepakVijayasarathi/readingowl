import { NextResponse } from 'next/server'
import { isAuthed } from '@/lib/auth'
import { list } from '@/lib/db'
import { getAnalytics } from '@/lib/analytics'

export const dynamic = 'force-dynamic'

export async function GET(req) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const q = new URL(req.url).searchParams
  const days = [1, 7, 30, 90, 365].includes(Number(q.get('days'))) ? Number(q.get('days')) : 30
  const country = /^[A-Z]{2}$/.test(q.get('country') || '') ? q.get('country') : ''
  return NextResponse.json(await getAnalytics({ days, country }, await list('leads')))
}
