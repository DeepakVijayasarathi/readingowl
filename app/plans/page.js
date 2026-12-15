import Link from 'next/link'
import { headers } from 'next/headers'
import { getSettings } from '@/lib/db'
import { waLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import { getPlans, getRates, MARKETS } from '@/lib/plans'
import Shell from '@/components/Shell'
import PlansView from '@/components/PlansView'
import CtaBand from '@/components/CtaBand'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Courses and Fees | Live Online Phonics',
  description: 'Plans and fees for Reading Owl live online phonics classes (one-to-one or small group), shown in your local currency.',
  alternates: { canonical: '/plans' },
}

export default async function Plans() {
  const [s, plans, rates] = await Promise.all([getSettings(), getPlans(), getRates()])
  const h = await headers()
  const guess = (h.get('cf-ipcountry') || h.get('x-vercel-ip-country') || h.get('x-country-code') || '').toUpperCase()
  const initial = MARKETS.some(m => m.code === guess) ? guess : 'IN'
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Courses', '/plans']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Courses</nav>
        <h1>Courses <span className="grad">and fees</span></h1>
        <p>Live online phonics, one-to-one or in small groups. Choose your country to see prices in your currency.</p>
      </div>
      <section className="sec">
        <div className="wrap">
          {plans.length ? (
            <PlansView plans={plans} rates={rates} markets={MARKETS} initial={initial} demo="/book-demo" />
          ) : (
            <div className="center" style={{ maxWidth: 560, margin: '0 auto' }}>
              <h2 className="t">Courses coming soon</h2>
              <p className="lead">Message us for current fees, or book a free demo class to get started.</p>
              <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
                <Link className="btn" href="/book-demo">Book a demo</Link>
                <a className="btn wa" href={waLink(s)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
              </div>
            </div>
          )}
        </div>
      </section>
      <CtaBand demo="/book-demo" wa={waLink(s)} cta={s.ctaText} />
    </Shell>
  )
}
