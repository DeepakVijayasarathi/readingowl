import { SITE_URL } from '@/lib/format'
import { getSettings } from '@/lib/db'

export const dynamic = 'force-dynamic'

export default async function robots() {
  const s = await getSettings()
  const extra = String(s.robotsExtra || '').split('\n').map(x => x.trim()).filter(x => x.startsWith('/'))
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', ...extra] }], sitemap: `${SITE_URL}/sitemap.xml`, host: SITE_URL }
}
