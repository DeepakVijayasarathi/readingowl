import Link from 'next/link'
import Icon from '@/components/Icon'
import { notFound } from 'next/navigation'
import { getSettings, getProgramBySlug, list } from '@/lib/db'
import { waLink, demoLink, SITE_URL } from '@/lib/format'
import { Content, headings } from '@/lib/content'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const p = await getProgramBySlug(params.slug)
  if (!p) return {}
  const desc = p.seoDescription || p.description
  return { title: p.seoTitle || p.name, description: desc, alternates: { canonical: `/classes/${p.slug}` }, openGraph: { title: p.seoTitle || p.name, description: desc, url: `/classes/${p.slug}` } }
}

export default async function Program({ params }) {
  const [s, p, all] = await Promise.all([getSettings(), getProgramBySlug(params.slug), list('programs', { publishedOnly: true })])
  if (!p) notFound()
  const others = all.filter(x => x.id !== p.id)
  const course = {
    '@context': 'https://schema.org', '@type': 'Course', name: p.name, description: p.seoDescription || p.description,
    url: `${SITE_URL}/classes/${p.slug}`, provider: { '@type': 'Organization', name: s.businessName, sameAs: SITE_URL },
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online' },
  }
  const toc = headings(p.details)
  return (
    <Shell>
      <JsonLd data={[course, breadcrumbLd([['Home', '/'], ['Classes', '/classes'], [p.name, `/classes/${p.slug}`]])]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/classes">Classes</Link> › {p.name}</nav>
        <h1><Icon name={p.icon} size={38} className="h1i" /> {p.name}</h1>
        <p>{p.description}</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
          <a className="btn wa" href={waLink(s, `Hi Reading Owl! I'd like to know more about the ${p.name}.`)} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> Enquire about this class</a>
        </div>
      </div>
      <div className="article-wrap">
        <article className="prose"><div style={{ marginBottom: 28 }}><img className="feature-img banner" src={`/images/${p.slug}-realistic.png`} alt={`${p.name} phonics class`} /></div><Content text={p.details || p.description} /></article>
        <aside className="side">
          {toc.length > 1 && <div className="toc"><h4>On this page</h4>{toc.map(t => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}</div>}
          <div className="sidecta"><h4>Have questions?</h4><p>We are happy to help you choose the right class.</p><a className="btn small wa" href={waLink(s)} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> {s.ctaText}</a></div>
        </aside>
      </div>
      {others.length > 0 && (
        <section className="sec alt"><div className="wrap"><h2 className="t">Other classes</h2><div className="grid" style={{ marginTop: 30 }}>
          {others.map(o => <article className="card" key={o.id}><div className="ico"><Icon name={o.icon} size={30} /></div><h3>{o.name}</h3><p>{o.description}</p><Link className="link" href={`/classes/${o.slug}`}>Learn more <Icon name="arrow" size={16} /></Link></article>)}
        </div></div></section>
      )}
      <CtaBand demo={demoLink(s)} wa={waLink(s)} cta={s.ctaText} />
    </Shell>
  )
}
