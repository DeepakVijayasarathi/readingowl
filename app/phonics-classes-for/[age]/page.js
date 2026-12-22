import Link from 'next/link'
import { notFound } from 'next/navigation'
import Icon from '@/components/Icon'
import Shell from '@/components/Shell'
import Faq from '@/components/Faq'
import CtaBand from '@/components/CtaBand'
import { getSettings } from '@/lib/db'
import { waLink, SITE_URL } from '@/lib/format'
import { AGE_PAGES, getAgePage } from '@/lib/ages'
import { JsonLd, breadcrumbLd, faqLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const page = getAgePage((await params).age)
  if (!page) return {}
  const canonical = `/phonics-classes-for/${page.slug}`
  return { title: page.title, description: page.description, alternates: { canonical }, openGraph: { images: ['/opengraph-image'], title: page.title, description: page.description, url: canonical } }
}

export default async function AgePage({ params }) {
  const page = getAgePage((await params).age)
  if (!page) notFound()
  const settings = await getSettings()
  const path = `/phonics-classes-for/${page.slug}`
  const faqs = page.faq.map(([question, answer], i) => ({ id: `age-${i}`, question, answer }))
  const service = { '@context': 'https://schema.org', '@type': 'Service', name: page.title, serviceType: 'Live online phonics classes', audience: { '@type': 'EducationalAudience', educationalRole: 'student', suggestedMinAge: page.age, suggestedMaxAge: page.age }, provider: { '@type': 'EducationalOrganization', '@id': `${SITE_URL}/#org`, name: settings.businessName }, url: SITE_URL + path }
  const message = `Hi Reading Owl! I would like to find the right phonics class for my ${page.age}-year-old.`
  return <Shell>
    <JsonLd data={[service, faqLd(faqs), breadcrumbLd([['Home', '/'], ['Classes', '/classes'], [`Age ${page.age}`, path]])]} />
    <div className="page-hero">
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/classes">Classes</Link> › Age {page.age}</nav>
      <span className="eyebrow">For children aged {page.age}</span>
      <h1>{page.title}</h1><p>{page.intro}</p>
      <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}><Link className="btn" href="/book-demo"><Icon name="calendar" size={19} /> Book a free demo</Link><a className="btn wa" href={waLink(settings, message)} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> Ask on WhatsApp</a></div>
    </div>
    <section className="sec"><div className="split">
      <div><span className="eyebrow">Starting point</span><h2 style={{ fontSize: '1.8rem', margin: '10px 0 14px' }}>Signs your {page.age}-year-old may be ready</h2><p style={{ color: 'var(--muted)' }}>Children do not need every skill before starting. These signs simply help the teacher choose an appropriate first activity.</p></div>
      <div className="panel"><ul className="checks">{page.ready.map(item => <li key={item}>{item}</li>)}</ul></div>
    </div></section>
    <section className="sec alt"><div className="wrap"><span className="eyebrow">Age-appropriate goals</span><h2 className="t">What children can work towards</h2><div className="grid" style={{ marginTop: 32 }}>{page.learn.map((item, i) => <article className="card" key={item}><div className="ico"><Icon name={['speaker', 'target', 'pencil', 'book'][i]} size={28} /></div><h3>{item}</h3></article>)}</div></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}><span className="eyebrow">Try this at home</span><h2 className="t" style={{ textAlign: 'left' }}>A short phonics activity for age {page.age}</h2><div className="proof-note"><Icon name="sparkles" size={25} /><p>{page.practice}</p></div><p>For more guidance, read <Link className="link" href="/blog/beginner-phonics-and-blending-guide">how to blend sounds into words</Link>, explore our <Link className="link" href="/phonics-glossary">phonics glossary</Link>, or compare the <Link className="link" href="/classes">three class levels</Link>.</p></div></section>
    <section className="sec alt"><div className="wrap"><h2 className="t">Questions parents of {page.age}-year-olds ask</h2><div style={{ maxWidth: 820, margin: '32px auto 0' }}><Faq items={faqs} /></div><p className="center" style={{ marginTop: 28 }}>Classes by age: {AGE_PAGES.map((item, i) => <span key={item.slug}>{i > 0 && ' · '}<Link className="link" href={`/phonics-classes-for/${item.slug}`}>Age {item.age}</Link></span>)}</p></div></section>
    <CtaBand demo="/book-demo" wa={waLink(settings, message)} cta="Ask about this age" title={`Find the right starting point for your ${page.age}-year-old`} text="Meet the teacher in a free live demo and receive a starting-level recommendation." />
  </Shell>
}
