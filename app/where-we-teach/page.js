import Link from 'next/link'
import Flag from '@/components/Flag'
import WorldMap from '@/components/WorldMap'
import { LOCATIONS } from '@/lib/locations'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import { getSettings } from '@/lib/db'
import { waLink } from '@/lib/format'
import { PAGE_META } from '@/lib/pageMeta'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/where-we-teach'].title,
  description: PAGE_META['/where-we-teach'].description,
  alternates: { canonical: '/where-we-teach' },
}

export default async function WhereWeTeach() {
  const s = await getSettings()
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Where we teach', '/where-we-teach']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Where we teach</nav>
        <h1>Online phonics classes <span className="grad">across the world</span></h1>
        <p>Live online classes mean your child can learn from home, wherever you are.</p>
      </div>
      <section className="sec">
        <div className="wrap">
          <p className="lead center">Pick your country to see how we teach families there.</p>
          <Reveal><WorldMap /></Reveal>
          <div className="loc-grid">
            {LOCATIONS.map(l => <Link key={l.slug} className="loc" href={`/online-phonics-classes/${l.slug}`}><Flag code={l.code} name={l.name} size={44} /><span>{l.name}<small>{l.tz.split(' (')[0]}</small></span></Link>)}
          </div>
        </div>
      </section>
      <CtaBand wa={waLink(s)} cta={s.ctaText} demo="/book-demo" />
    </Shell>
  )
}
