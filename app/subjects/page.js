import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings } from '@/lib/db'
import { waLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import { SUBJECTS } from '@/lib/subjects'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'

import { PAGE_META } from '@/lib/pageMeta'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/subjects'].title,
  description: PAGE_META['/subjects'].description,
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
      <section className="sec subj-sec">
        <div className="wrap">
          <div className="subj-grid">
            {SUBJECTS.map((x, i) => (
              <Reveal key={x.id} delay={(i % 2) * 90}>
                <article id={x.id} className={`subj s${i % 4}`}>
                  <div className="subj-head">
                    <span className="subj-ico"><Icon name={x.icon} size={30} /></span>
                    <h2>{x.name}</h2>
                  </div>
                  <p className="subj-lead">{x.short}</p>
                  <h3>What children work on</h3>
                  <ul>{x.learn.map(t => <li key={t}><span><Icon name="check" size={14} /></span>{t}</li>)}</ul>
                  <div className="subj-cta">
                    <a className="btn" href="/book-demo"><Icon name="calendar" size={18} /> Book a demo</a>
                    {x.href && <Link className="btn ghost" href={x.href}>See the levels</Link>}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <article id="hindi" className="subj-soon">
              <span className="subj-ico" lang="hi" aria-hidden="true">अ</span>
              <div>
                <h2>Hindi <em>Coming soon</em></h2>
                <p>We are getting ready to add Hindi. Message us if you would like to hear when classes start.</p>
              </div>
              <a className="btn wa" href={waLink(s, 'Hi Reading Owl! Please let me know when Hindi classes start.')} target="_blank" rel="noreferrer"><Icon name="message" size={18} /> Enquire on WhatsApp</a>
            </article>
          </Reveal>
        </div>
      </section>
      <CtaBand wa={wa} cta={s.ctaText} demo="/book-demo" title="Not sure which subject is right?" text="Tell us about your child and we will suggest where to begin." />
    </Shell>
  )
}
