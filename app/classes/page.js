import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings, list } from '@/lib/db'
import { waLink, demoLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/format'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'

import { PAGE_META } from '@/lib/pageMeta'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/classes'].title,
  description: PAGE_META['/classes'].description,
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
      <section className="sec alt"><div className="wrap"><h2 className="t">Find phonics classes by age</h2><p className="lead">See typical starting skills, age-appropriate goals and a simple activity to try at home.</p><div className="grid" style={{ marginTop: 30 }}>
        {[[4, 'smile', 'Playful sound games, rhymes and first blending for children who are curious about letters.'], [5, 'pencil', 'Secure letter sounds, blending and early spelling so simple books start to open up.'], [6, 'book', 'Vowel patterns, fluent reading and spelling for children who guess at longer words.']].map(([age, ic, txt]) => <Link className="card" key={age} href={`/phonics-classes-for/${age}-year-olds`}><div className="ico"><Icon name={ic} size={30} /></div><h3>Phonics for {age} year olds</h3><p>{txt}</p><span className="link">View age guide <Icon name="arrow" size={16} /></span></Link>)}
      </div></div></section>
      <CtaBand demo="/book-demo" wa={waLink(s, 'Hi Reading Owl! Which class is right for my child?')} cta="Ask which class is right" title="Not sure which class fits your child?" text="Message us and we will help you choose." />
    </Shell>
  )
}
