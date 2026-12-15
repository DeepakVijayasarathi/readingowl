import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings } from '@/lib/db'
import { waLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import { SUBJECTS } from '@/lib/subjects'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Phonics, Grammar, Writing and Speaking Classes',
  description: 'Live online classes for children in phonics, grammar, creative writing and public speaking, one-to-one or in small groups of 2 to 4.',
  alternates: { canonical: '/subjects' },
}

export default async function Subjects() {
  const s = await getSettings()
  const wa = waLink(s)
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Subjects', '/subjects']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Subjects</nav>
        <h1>Our <span className="grad">subjects</span></h1>
        <p>Phonics, grammar, creative writing and public speaking, taught live online, one-to-one or in small groups of 2 to 4 children.</p>
      </div>
      {SUBJECTS.map((x, i) => (
        <section key={x.id} id={x.id} className={`sec${i % 2 ? '' : ' alt'}`}>
          <div className="wrap">
            <Reveal>
              <div className="ico" style={{ margin: "0 auto 12px" }}><Icon name={x.icon} size={34} /></div>
              <h2 className="t">{x.name}</h2>
              <p className="lead">{x.short}</p>
            </Reveal>
            <Reveal delay={100}>
              <h3 className="center" style={{ marginTop: 28 }}>What children work on</h3>
              <ul className="checks" style={{ maxWidth: 560, margin: '16px auto 0' }}>{x.learn.map(t => <li key={t}>{t}</li>)}</ul>
              <div className="row center" style={{ marginTop: 26, justifyContent: 'center' }}>
                <a className="btn" href="/book-demo"><Icon name="calendar" size={19} /> Book a demo</a>
                {x.href && <Link className="btn ghost" href={x.href}>See the levels</Link>}
              </div>
            </Reveal>
          </div>
        </section>
      ))}
      <CtaBand wa={wa} cta={s.ctaText} demo="/book-demo" title="Not sure which subject is right?" text="Tell us about your child and we will suggest where to begin." />
    </Shell>
  )
}
