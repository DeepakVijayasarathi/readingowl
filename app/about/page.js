import Link from 'next/link'
import { getSettings, list } from '@/lib/db'
import { waLink, demoLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'
import Icon from '@/components/Icon'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'About Reading Owl | Structured Phonics for Kids',
  description: 'Reading Owl is a structured, one-to-one online phonics programme that helps children read English independently, step by step.',
  alternates: { canonical: '/about' },
}

const APPROACH = [
  ['Learn letter sounds', 'speaker'], ['Blend and segment words', 'sparkles'], ['Read and spell words', 'pencil'],
  ['Understand spelling rules and patterns', 'target'], ['Read sentences, paragraphs and stories', 'book'], ['Build fluency and independence', 'trend'],
]
const OFFER = [
  ['1:1 live online classes', 'monitor'], ['2-3 classes per week', 'calendar'], ['Personalised attention', 'smile'],
  ['Digital worksheets', 'pencil'], ['Interactive games and activities', 'play'], ['Regular updates to parents', 'message'],
]

export default async function About() {
  const [s, programs] = await Promise.all([getSettings(), list('programs', { publishedOnly: true })])
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['About', '/about']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › About</nav>
        <h1>About <span className="grad">Reading Owl</span></h1>
        <p>A structured phonics programme that helps children read English independently.</p>
      </div>

      <section className="sec">
        <div className="wrap band">
          <Reveal>
            <span className="eyebrow">Our story</span>
            <h2 className="t">Understanding sounds, not memorising words</h2>
            <p className="ab-p">Reading Owl was started with the aim of helping children develop strong reading skills through phonics. We believe children should understand how words are formed and how sounds work, instead of depending only on memorisation.</p>
            <p className="ab-p">Our programme introduces concepts step by step. Children begin with letter sounds, move on to blending and word reading, and gradually learn spelling patterns and independent reading. Lessons are interactive, engaging and easy to follow.</p>
          </Reveal>
          <Reveal delay={120}><img className="feature-img" src="/images/teacher-portrait-v2.png" alt="Smiling phonics teacher in a bright home teaching corner with colourful letter cards" /></Reveal>
        </div>
      </section>

      <section className="sec dark">
        <div className="wrap">
          <Reveal>
            <div className="mission">
              <span className="mission-ic"><Icon name="target" size={32} /></span>
              <div><span className="eyebrow" style={{ margin: '0 0 8px', color: 'var(--y)' }}>Our mission</span>
                <p>To help children become confident and independent readers through structured, effective and engaging phonics instruction.</p></div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Our teaching approach</span><h2 className="t">One skill at a time</h2>
            <p className="lead">We follow a systematic method where children build each skill before moving to the next.</p></Reveal>
          <div className="ab-steps">
            {APPROACH.map(([t, ic], i) => (
              <Reveal key={t} delay={i * 70}>
                <div className={`ab-step c${i % 6}`}><span className="ab-no">{i + 1}</span><span className="ico"><Icon name={ic} size={26} /></span><h3>{t}</h3></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Our programme</span><h2 className="t">Three levels to independent reading</h2>
            <p className="lead">Each level builds on the last. Time to finish a level depends on your child&apos;s pace.</p></Reveal>
          <div className="grid">
            {programs.map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <Link href={`/classes/${p.slug}`} className="card" style={{ height: '100%' }}>
                  <div className="ico"><Icon name={p.icon} size={30} /></div>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <span className="link">View level <Icon name="arrow" size={16} /></span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">What we offer</span><h2 className="t">Everything your child needs to read</h2></Reveal>
          <div className="ab-offer">
            {OFFER.map(([t, ic], i) => (
              <Reveal key={t} delay={i * 60}><div className={`ab-o c${i % 6}`}><span className="ico"><Icon name={ic} size={24} /></span><b>{t}</b></div></Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand demo={demoLink(s)} wa={waLink(s)} cta={s.ctaText} />
    </Shell>
  )
}
