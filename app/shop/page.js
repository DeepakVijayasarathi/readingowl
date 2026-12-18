import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings, list } from '@/lib/db'
import { waLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'

import { PAGE_META } from '@/lib/pageMeta'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/shop'].title,
  description: PAGE_META['/shop'].description,
  alternates: { canonical: '/shop' },
}

export default async function Shop() {
  const [s, products] = await Promise.all([getSettings(), list('products', { publishedOnly: true })])
  const ask = text => waLink(s, text)
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Shop', '/shop']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Shop</nav>
        <h1>Story books <span className="grad">and worksheets</span></h1>
        <p>Specially created by our teachers to help children practise reading at home.</p>
      </div>
      <section className="sec">
        <div className="wrap">
          {products.length ? (
            <div className="grid">
              {products.map(p => (
                <article className="card shop-card" key={p.id}>
                  {p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <div className="shop-ph" aria-hidden="true"><Icon name="book" size={48} /></div>}
                  <span className="tag">{p.type}</span>
                  <h3>{p.name}</h3>
                  {p.description && <p>{p.description}</p>}
                  {p.price && <p className="shop-price">{p.price}</p>}
                  {p.sample && <a className="btn ghost small shop-sample" href={p.sample} target="_blank" rel="noreferrer"><Icon name="book" size={17} /> Read sample (PDF)</a>}
                  <a className="btn wa small" href={ask(`Hi Reading Owl! I would like to order "${p.name}".`)} target="_blank" rel="noreferrer"><Icon name="message" size={17} /> Enquire on WhatsApp</a>
                </article>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="shop-soon">
                <div className="ico"><Icon name="book" size={34} /></div>
                <h2 className="t">Our story books and worksheets are coming soon</h2>
                <p className="lead">We are getting our specially created story books and worksheets ready. Message us to hear when they are available.</p>
                <a className="btn wa" href={ask('Hi Reading Owl! Please tell me when your story books and worksheets are available.')} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> {s.ctaText}</a>
              </div>
            </Reveal>
          )}
        </div>
      </section>
      <CtaBand wa={waLink(s)} cta={s.ctaText} demo="/book-demo" />
    </Shell>
  )
}
