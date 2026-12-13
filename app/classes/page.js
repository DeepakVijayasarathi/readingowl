import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings, list } from '@/lib/db'
import { waLink, demoLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Online Phonics Classes & Programs for Kids',
  description: 'Explore our live online phonics, reading fluency and story time programs for children.',
  alternates: { canonical: '/classes' },
}

export default async function Classes() {
  const [s, programs] = await Promise.all([getSettings(), list('programs', { publishedOnly: true })])
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Classes', '/classes']])} />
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
      <CtaBand demo={demoLink(s)} wa={waLink(s, 'Hi Reading Owl! Which class is right for my child?')} cta="Ask which class is right" title="Not sure which class fits your child?" text="Message us and we will help you choose." />
    </Shell>
  )
}
