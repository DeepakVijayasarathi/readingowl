import Link from 'next/link'
import Icon from '@/components/Icon'
import Flag from '@/components/Flag'
import { notFound } from 'next/navigation'
import { getSettings, list } from '@/lib/db'
import { waLink, demoLink, SITE_URL } from '@/lib/format'
import { LOCATIONS, getLocation } from '@/lib/locations'
import { JsonLd, breadcrumbLd, faqLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import Faq from '@/components/Faq'
import CtaBand from '@/components/CtaBand'

export const dynamic = 'force-dynamic'

export function generateMetadata({ params }) {
  const l = getLocation(params.country)
  if (!l) return {}
  const title = `Online Phonics Classes in ${l.name}`
  const description = `Live online phonics classes for children in ${l.name}. Friendly, structured lessons that help kids learn letter sounds, blend words and read with confidence.`
  return { title, description, alternates: { canonical: `/online-phonics-classes/${l.slug}` }, openGraph: { title, description, url: `/online-phonics-classes/${l.slug}` } }
}

export default async function Country({ params }) {
  const l = getLocation(params.country)
  if (!l) notFound()
  const [s, programs] = await Promise.all([getSettings(), list('programs', { publishedOnly: true })])
  const faqs = l.faq.map(([question, answer], i) => ({ id: 'q' + i, question, answer }))
  const url = `/online-phonics-classes/${l.slug}`
  const svc = {
    '@context': 'https://schema.org', '@type': 'Service', name: `Online phonics classes in ${l.name}`, serviceType: 'Online phonics classes',
    provider: { '@type': 'EducationalOrganization', name: s.businessName, url: SITE_URL }, areaServed: l.name, url: SITE_URL + url,
  }
  return (
    <Shell>
      <JsonLd data={[svc, faqLd(faqs), breadcrumbLd([['Home', '/'], [`Phonics in ${l.name}`, url]])]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Online phonics classes › {l.name}</nav>
        <div className="hero-flag"><Flag code={l.code} name={l.name} size={72} /></div>
        <h1>Online Phonics Classes in {l.name}</h1>
        <p>{l.intro}</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
          <a className="btn wa" href={waLink(s, `Hi Reading Owl! I'm in ${l.name} and would like to know about your phonics classes.`)} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> {s.ctaText}</a>
        </div>
      </div>
      <section className="sec"><div className="split">
        <div>
          <h2 style={{ fontSize: '1.8rem' }}>Why online phonics works for families in {l.name}</h2>
          <p style={{ margin: '14px 0', color: 'var(--muted)' }}>{l.why}</p>
          <p style={{ color: 'var(--muted)' }}><b>Time zone:</b> we plan classes around {l.tz}.</p>
        </div>
        <div className="panel" style={{ textAlign: 'left' }}>
          <h3>What you get</h3>
          <ul className="checks">{l.points.map(p => <li key={p}>{p}</li>)}</ul>
        </div>
      </div></section>
      <section className="sec alt"><div className="wrap">
        <h2 className="t">Classes available in {l.name}</h2>
        <div className="grid" style={{ marginTop: 30 }}>
          {programs.map(p => <article className="card" key={p.id}><div className="ico"><Icon name={p.icon} size={30} /></div><h3>{p.name}</h3><p>{p.description}</p><Link className="link" href={`/classes/${p.slug}`}>Learn more <Icon name="arrow" size={16} /></Link></article>)}
        </div>
      </div></section>
      <section className="sec"><div className="wrap"><h2 className="t">Frequently asked questions</h2><div style={{ marginTop: 30 }}><Faq items={faqs} /></div>
        <p className="center" style={{ marginTop: 30 }}>Also teaching in: {LOCATIONS.filter(x => x.slug !== l.slug).map((x, i) => <span key={x.slug}>{i > 0 && ' · '}<Link className="link" href={`/online-phonics-classes/${x.slug}`}><Flag code={x.code} size={20} />{x.name}</Link></span>)}</p>
      </div></section>
      <CtaBand demo={demoLink(s)} wa={waLink(s, `Hi Reading Owl! I'm in ${l.name}.`)} cta={s.ctaText} title={`Start phonics from home in ${l.name}`} />
    </Shell>
  )
}
