import { list } from '@/lib/db'
import { SITE_URL } from '@/lib/format'
import { LOCATIONS } from '@/lib/locations'

export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const [posts, programs] = await Promise.all([list('posts', { publishedOnly: true }), list('programs', { publishedOnly: true })])
  const now = new Date()
  const u = (path, priority, changeFrequency = 'monthly', lastModified = now) => ({ url: SITE_URL + path, lastModified, changeFrequency, priority })
  return [
    u('', 1, 'weekly'), u('/classes', 0.9), u('/about', 0.6), u('/contact', 0.6), u('/blog', 0.8, 'weekly'),
    ...programs.map(p => u(`/classes/${p.slug}`, 0.8)),
    ...LOCATIONS.map(l => u(`/online-phonics-classes/${l.slug}`, 0.85)),
    ...posts.filter(p => !p.noindex).map(p => u(`/blog/${p.slug}`, 0.7, 'monthly', p.updatedAt || p.date)),
  ]
}
