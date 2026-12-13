import AdminApp from '@/components/AdminApp'
import { SCHEMAS, SETTINGS_FIELDS } from '@/lib/schema'
import { LOCATIONS } from '@/lib/locations'
import { SITE_URL } from '@/lib/format'

export const dynamic = 'force-dynamic'

// Titles/descriptions of the fixed pages, mirrored here for the SEO audit.
const STATIC_PAGES = [
  { name: 'Classes', path: '/classes', title: 'Online Phonics Classes & Programs for Kids', description: 'Explore our live online phonics, reading fluency and story time programs for children.' },
  { name: 'About', path: '/about', title: 'About Reading Owl | Structured Phonics for Kids', description: 'Reading Owl is a structured, one-to-one online phonics programme that helps children read English independently, step by step.' },
  { name: 'Contact', path: '/contact', title: 'Contact Us', description: 'Contact The Reading Owl by WhatsApp, phone, email or the enquiry form to ask about our online phonics classes.' },
  { name: 'Blog', path: '/blog', title: 'Phonics & Reading Blog for Parents', description: 'Practical phonics tips, games and reading advice for parents of young children.' },
]

export default function AdminPage() {
  const locations = LOCATIONS.map(l => ({ slug: l.slug, name: l.name, title: `Online Phonics Classes in ${l.name}`,
    description: `Live online phonics classes for children in ${l.name}. Friendly, structured lessons that help kids learn letter sounds, blend words and read with confidence.` }))
  return <AdminApp schemas={SCHEMAS} settingsFields={SETTINGS_FIELDS} siteUrl={SITE_URL} staticPages={STATIC_PAGES} locations={locations} />
}
