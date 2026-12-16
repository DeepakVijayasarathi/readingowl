import AdminApp from '@/components/AdminApp'
import { SCHEMAS, SETTINGS_FIELDS } from '@/lib/schema'
import { LOCATIONS, locationMeta } from '@/lib/locations'
import { PAGE_META } from '@/lib/pageMeta'
import { SITE_URL } from '@/lib/format'
import { AGE_PAGES } from '@/lib/ages'

export const dynamic = 'force-dynamic'

// Fixed pages checked by the SEO audit.
const STATIC_PAGES = [
  ...Object.entries(PAGE_META).map(([path, m]) => ({ path, ...m })),
  { name: 'Assessment', path: '/free-phonics-assessment', title: 'Free Phonics Assessment for Kids Online', description: 'Try a free online phonics starting-level check for your child. Identify a likely learning stage and book a live demo for a teacher recommendation.' },
  ...AGE_PAGES.map(page => ({ name: `Age ${page.age}`, path: `/phonics-classes-for/${page.slug}`, title: page.title, description: page.description })),
]

export default function AdminPage() {
  const locations = LOCATIONS.map(l => ({ slug: l.slug, name: l.name, ...locationMeta(l) }))
  return <AdminApp schemas={SCHEMAS} settingsFields={SETTINGS_FIELDS} siteUrl={SITE_URL} staticPages={STATIC_PAGES} locations={locations} />
}
