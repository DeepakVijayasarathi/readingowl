import { list } from '@/lib/db'
import { SITE_URL } from '@/lib/format'
import { LOCATIONS } from '@/lib/locations'
import { AGE_PAGES } from '@/lib/ages'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const [posts, programs] = await Promise.all([list('posts', { publishedOnly: true }), list('programs', { publishedOnly: true })])
  const dates = posts.map(p => new Date(p.updatedAt || p.date || 0).getTime()).filter(Boolean)
  const now = new Date(Math.max(Date.now() - 7 * 864e5, ...(dates.length ? dates : [0])))
  const u = (path, priority, changeFrequency = 'monthly', lastModified = now) => ({ url: SITE_URL + path, lastModified, changeFrequency, priority })
  return [
    u('', 1, 'weekly'), u('/classes', 0.9), u('/about', 0.6), u('/contact', 0.6), u('/blog', 0.8, 'weekly'), u('/phonics-glossary', 0.6), u('/free-phonics-assessment', 0.9), u('/book-demo', 0.9), u('/plans', 0.8), u('/subjects', 0.8), u('/shop', 0.6), u('/how-it-works', 0.6), u('/app-and-games', 0.5),
    u('/faq', 0.6), u('/where-we-teach', 0.6), u('/careers', 0.5),
    ...programs.map(p => u(`/classes/${p.slug}`, 0.8)),
    ...LOCATIONS.map(l => u(`/online-phonics-classes/${l.slug}`, 0.85)),
    ...AGE_PAGES.map(a => u(`/phonics-classes-for/${a.slug}`, 0.85)),
    ...posts.filter(p => !p.noindex).map(p => u(`/blog/${p.slug}`, 0.7, 'monthly', p.updatedAt || p.date)),
  ]
}
