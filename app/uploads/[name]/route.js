import fs from 'fs/promises'
import path from 'path'
import { DATA_DIR } from '@/lib/dataDir'

export const dynamic = 'force-dynamic'
const TYPES = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', pdf: 'application/pdf' }

// Serves images and sample PDFs uploaded from the admin. Names are random, so a long cache time is safe.
export async function GET(_req, { params }) {
  const { name } = await params
  const m = /^[a-f0-9]{24}\.(jpg|png|gif|webp|pdf)$/.exec(name || '')
  if (!m) return new Response('Not found', { status: 404 })
  try {
    const data = await fs.readFile(path.join(DATA_DIR, 'uploads', name))
    return new Response(data, { headers: { 'Content-Type': TYPES[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } })
  } catch { return new Response('Not found', { status: 404 }) }
}
