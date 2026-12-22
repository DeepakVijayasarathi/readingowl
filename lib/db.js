import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { SCHEMAS } from './schema'
import { DATA_DIR } from './dataDir'

const dir = DATA_DIR
const seedDir = path.join(process.cwd(), 'data')
export const COLLECTIONS = [...Object.keys(SCHEMAS), 'leads']

export const DEFAULT_SETTINGS = {
  businessName: 'The Reading Owl',
  heroTitle: 'Helping kids become confident readers',
  heroText: 'Fun, friendly online phonics classes for young learners, in India, Singapore, Australia, Dubai, USA & UK.',
  ctaText: 'Enquire on WhatsApp',
  whatsapp: '917972697722',
  phone: '7972697722',
  email: 'readwithkhyati@gmail.com',
  instagram: 'https://www.instagram.com/reading_owl_phonics/',
  facebook: 'https://www.facebook.com/share/1Fi8sBqLme/', youtube: '',
  seoTitle: 'Online Phonics Classes for Kids | The Reading Owl',
  seoDescription: 'Online phonics classes that help kids become confident readers. Live, friendly lessons for children in India, Singapore, Australia, Dubai, USA and the UK.',
  seoKeywords: 'online phonics classes, phonics for kids, learn to read online, reading classes for children',
  ogImage: '', bingVerification: '', twitterHandle: '', gaId: '', robotsExtra: '',
  googleVerification: '',
  aboutText: `## Our mission\n\nAt The Reading Owl we help children become confident readers through friendly, structured online phonics classes.\n\n## How we teach\n\n- Children learn letter sounds first, then how to blend them into words\n- Lessons are live, playful and paced for young learners\n- We keep practice short, fun and encouraging\n\n## Learning without borders\n\nBecause our classes are online, we teach families across India, Singapore, Australia, Dubai, the USA and the UK. We plan class times around your time zone.`,
  authorName: 'The Reading Owl teaching team', authorRole: 'Online phonics educators', authorQualifications: '',
  authorBio: 'We help children from age 3.5 build reading confidence through structured, live online phonics lessons.',
  authorImage: '/images/teacher-portrait-v2.webp',
}

async function read(name, fallback) {
  try { return JSON.parse(await fs.readFile(path.join(dir, name + '.json'), 'utf8')) } catch {}
  if (dir !== seedDir) {
    try { return JSON.parse(await fs.readFile(path.join(seedDir, name + '.json'), 'utf8')) } catch {}
  }
  return fallback
}
async function write(name, data) {
  await fs.mkdir(dir, { recursive: true })
  const file = path.join(dir, name + '.json')
  const tmp = file + '.tmp'
  await fs.writeFile(tmp, JSON.stringify(data, null, 2))
  await fs.rename(tmp, file)
}

export async function getSettings() {
  return { ...DEFAULT_SETTINGS, ...(await read('settings', {})) }
}
export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch }
  await write('settings', next)
  return next
}

const byOrder = (a, b) => (a.order || 0) - (b.order || 0) || (b.createdAt || '').localeCompare(a.createdAt || '')
const byDate = (a, b) => (b.date || b.createdAt || '').localeCompare(a.date || a.createdAt || '')
export const isPostLive = (post, now = Date.now()) => {
  if (!post?.published) return false
  if (!post.scheduledAt) return true
  const time = new Date(post.scheduledAt).getTime()
  return !Number.isFinite(time) || time <= now
}

export async function list(c, { publishedOnly = false } = {}) {
  let items = await read(c, [])
  if (publishedOnly) items = items.filter(i => c === 'posts' ? isPostLive(i) : i.published)
  return items.sort(c === 'posts' || c === 'leads' ? byDate : byOrder)
}
export async function getPostBySlug(slug) {
  return (await list('posts', { publishedOnly: true })).find(p => p.slug === slug) || null
}

export async function getProgramBySlug(slug) {
  return (await list('programs', { publishedOnly: true })).find(p => p.slug === slug) || null
}

export function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'post'
}

export async function create(c, data) {
  const items = await read(c, [])
  const item = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...(c === 'leads' ? { status: 'new' } : {}), ...data }
  if (c === 'posts' || c === 'programs') {
    item.slug = uniqueSlug(items, slugify(item.slug || item.title || item.name))
  }
  if (c === 'posts') item.date = item.date || item.createdAt.slice(0, 10)
  items.push(item)
  await write(c, items)
  return item
}
export async function update(c, id, data) {
  const items = await read(c, [])
  const i = items.findIndex(x => x.id === id)
  if (i < 0) return null
  if (c === 'posts' || c === 'programs') data.slug = uniqueSlug(items.filter(x => x.id !== id), slugify(data.slug || data.title || data.name || items[i].slug))
  items[i] = { ...items[i], ...data, updatedAt: new Date().toISOString() }
  await write(c, items)
  return items[i]
}
export async function remove(c, id) {
  const items = await read(c, [])
  await write(c, items.filter(x => x.id !== id))
}
// Bulk operations for ordered collections (single read/write).
// action: 'reorder' (ids in new order -> order 1..n), 'publish', 'unpublish', 'delete'
export async function bulk(c, action, ids) {
  const items = await read(c, [])
  const set = new Set(ids)
  const now = new Date().toISOString()
  let next = items
  if (action === 'delete') next = items.filter(x => !set.has(x.id))
  else if (action === 'publish' || action === 'unpublish') next = items.map(x => set.has(x.id) ? { ...x, published: action === 'publish', updatedAt: now } : x)
  else if (action === 'reorder') {
    // Items not listed keep their relative position after the listed ones.
    const rest = items.slice().sort(byOrder).filter(x => !set.has(x.id)).map(x => x.id)
    const seq = [...ids.filter(id => items.some(x => x.id === id)), ...rest]
    const pos = new Map(seq.map((id, i) => [id, i + 1]))
    next = items.map(x => ({ ...x, order: pos.get(x.id) }))
  } else return null
  await write(c, next)
  return { ok: true, count: action === 'delete' ? items.length - next.length : ids.length }
}
function uniqueSlug(items, base) {
  let s = base, n = 2
  while (items.some(x => x.slug === s)) s = `${base}-${n++}`
  return s
}
