import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings, list } from '@/lib/db'
import { waLink, demoLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/format'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Online Phonics Classes for Kids: 3 Levels',
  description: 'Explore our three-level online phonics programme: Alphabet Adventure, Reading Rangers and Book Buddies. Live online classes, one-to-one or in small groups, for children from 3.5 years.',
  alternates: { canonical: '/classes' },
}

export default async function Classes() {
  const [s, programs] = await Promise.all([getSettings(), list('programs', { publishedOnly: true })])
  return (
    <Shell>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Classes', '/classes']]), { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Online phonics classes', itemListElement: programs.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/classes/${p.slug}`, name: p.name })) }]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Classes</nav>
        <h1>Online phonics classes &amp; programs</h1>
        <p>Live, friendly lessons that help children learn to read, read fluently and love books.</p>
      </div>
      <section className="sec"><div className="wrap"><div className="grid">
        {programs.map(p => (
          <article className="card" key={p.id}>
            <div className="ico"><Icon name={p.icon} size={30} /></div><h2 style={{ fontSize: '1.35rem' }}>{p.name}</h2>
            {p.age && <span className="tag">Ages {p.age}</span>}
            <p>{p.description}</p>
            <Link className="link" href={`/classes/${p.slug}`}>See details <Icon name="arrow" size={16} /></Link>
          </article>
        ))}
      </div></div></section>
      <CtaBand demo="/book-demo" wa={waLink(s, 'Hi Reading Owl! Which class is right for my child?')} cta="Ask which class is right" title="Not sure which class fits your child?" text="Message us and we will help you choose." />
    </Shell>
  )
}
