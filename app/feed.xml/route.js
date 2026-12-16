import { list, getSettings } from '@/lib/db'
import { SITE_URL } from '@/lib/format'

export const dynamic = 'force-dynamic'
const xml = value => String(value ?? '').replace(/[<>&'\"]/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[char]))

export async function GET() {
  const [posts, settings] = await Promise.all([list('posts', { publishedOnly: true }), getSettings()])
  const items = posts.filter(post => !post.noindex).slice(0, 30).map(post => `<item>
    <title>${xml(post.title)}</title><link>${SITE_URL}/blog/${xml(post.slug)}</link>
    <guid isPermaLink="true">${SITE_URL}/blog/${xml(post.slug)}</guid>
    <description>${xml(post.excerpt || post.seoDescription)}</description>
    <pubDate>${new Date(post.updatedAt || post.date).toUTCString()}</pubDate>
    <category>${xml(post.category)}</category>
  </item>`).join('\n')
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>
    <title>${xml(settings.businessName)} Phonics &amp; Reading Blog</title>
    <link>${SITE_URL}/blog</link><description>${xml(settings.seoDescription)}</description>
    <language>en</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link xmlns:atom="http://www.w3.org/2005/Atom" href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    ${items}</channel></rss>`
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400' } })
}
