import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings, list } from '@/lib/db'
import { reelEmbed, waLink, fmtDate } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import PoweredBy from '@/components/PoweredBy'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'
import Reels from '@/components/Reels'
import Playground from '@/components/Playground'

import { PAGE_META } from '@/lib/pageMeta'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/how-it-works'].title,
  description: PAGE_META['/how-it-works'].description,
  alternates: { canonical: '/how-it-works' },
}

export default async function HowItWorks() {
  const [s, programs] = await Promise.all([getSettings(), list('programs', { publishedOnly: true })])
  const wa = waLink(s)
  const demo = '/book-demo'
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['How it works', '/how-it-works']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › How it works</nav>
        <h1>How it <span className="grad">works</span></h1>
        <p>From your first free demo to a confident, independent reader.</p>
      </div>

      <section id="problem" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Sound familiar?</span><h2 className="t">When reading feels hard, children lose confidence</h2>
            <p className="lead">Many bright children struggle, not because they cannot read, but because nobody showed them how letters and sounds fit together.</p></Reveal>
          <div className="problems">
            {[['Guessing instead of reading', 'Children who memorise words or guess from pictures get stuck the moment a word is new.', 'c0'], ['Homework time turns into a battle', 'Frustration with reading makes children avoid books, and parents unsure how to help.', 'c3'], ['Spelling seems random', 'English has patterns, but without them every word feels like something to memorise.', 'c4']].map(([t, d, c], i) => (
              <Reveal key={t} delay={i * 90}><div className={`problem ${c}`}><h3>{t}</h3><p>{d}</p></div></Reveal>
            ))}
          </div>
          <Reveal delay={120}><p className="problem-fix"><Icon name="sparkles" size={22} /> <span><b>Phonics gives them a method.</b> Learn the sounds, blend them into words, and read anything, one step at a time.</span></p></Reveal>
        </div>
      </section>

      <section className="sec dark how-section">
        <div className="wrap">
          <Reveal><span className="eyebrow" style={{ color: 'var(--y)' }}>Their reading story</span><h2 className="t">From first sounds to a confident reader</h2>
            <p className="lead">Every child&apos;s journey unfolds one joyful step at a time—with patient, personal guidance in every class.</p></Reveal>
          <div className="flow">
            {[
              ['speaker', 'Discover every sound', 'Your child learns to recognise letters and say their sounds through playful, interactive activities.'],
              ['sparkles', 'Blend sounds into words', 'With gentle practice, separate sounds begin to click together into words, sentences and little stories.'],
              ['book', 'Read with confidence', 'Your child grows into a happy, independent reader—ready to explore books and express bright ideas.'],
            ].map(([ic, t, d], i) => (
              <Reveal key={t} delay={i * 140} className="flow-item">
                <div className="flow-card">
                  <div className="growth-image" aria-hidden="true">
                    <img src="/images/reading-growth-story-realistic.webp" alt="" loading="lazy" />
                    <span className="flow-no">Step 0{i + 1}</span>
                  </div>
                  <div className="flow-body">
                    <span className="flow-ico"><Icon name={ic} size={26} /></span>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="story-finish"><Icon name="star" size={18} /> The happy ending: a confident, independent reader</div>
          <div className="flow-cta">
            <a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a>
            <span>or <a href="#contact">send us a message</a></span>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap band rev">
          <Reveal><img className="feature-img live-class-img" src="/images/live-online-class-realtime.webp" alt="Teacher and child enjoying a real-time online phonics class" loading="lazy" /></Reveal>
          <Reveal delay={120}>
            <span className="eyebrow">What we offer</span>
            <h2 className="t">Personal attention in every class</h2>
            <ul>
              <li>Live online classes, one-to-one or in small groups of 2 to 4 children, two to three per week</li><li>Your child gets the teacher&apos;s focused attention</li><li>Digital worksheets</li>
              <li>Interactive games and activities</li><li>Regular updates to parents</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section id="teacher" className="sec alt">
        <div className="wrap band">
          <Reveal><img className="feature-img teacher-home" src="/images/teacher-portrait-v2.webp" alt="Smiling phonics teacher in a bright home teaching corner with colourful letter cards and books" loading="lazy" /></Reveal>
          <Reveal delay={120}>
            <span className="eyebrow">Your child&apos;s teacher</span>
            <h2 className="t">Patient, personal, at your child&apos;s pace</h2>
            <p className="ab-p">Classes are one-to-one or in small groups of 2 to 4 children, so lessons move at your child&apos;s pace and no one gets left behind.</p>
            <ul>
              <li>Structured phonics curriculum, built step by step</li>
              <li>Regular practice and revision</li>
              <li>Focus on reading and spelling skills</li>
              <li>Regular updates to parents</li>
            </ul>
            <div className="row" style={{ marginTop: 24 }}><a className="btn" href={demo}><Icon name="calendar" size={19} /> Meet the teacher in a demo</a></div>
          </Reveal>
        </div>
      </section>

      <section className="sec">
        <div className="wrap band">
          <Reveal>
            <span className="eyebrow">Why phonics?</span>
            <h2 className="t">Sounds first, so reading makes sense</h2>
            <p className="lead" style={{ textAlign: 'left', margin: 0 }}>Phonics shows children how letters and sounds work together to form words. Through our programme, children learn to:</p>
            <ul>
              <li>Recognise letters and their sounds</li><li>Blend sounds to read words</li><li>Break words into individual sounds</li>
              <li>Understand spelling patterns and rules</li><li>Read unfamiliar words independently</li><li>Develop reading accuracy and fluency</li>
            </ul>
          </Reveal>
          <Reveal delay={120}><img className="feature-img" src="/images/why-phonics-realistic.webp" alt="Child sounding out cat with letter tiles" loading="lazy" /></Reveal>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Why Reading Owl</span><h2 className="t">Why parents choose us</h2></Reveal>
          <div className="bento" style={{ marginTop: 40 }}>
            <div className="bx w2 hl"><div className="ico"><Icon name="target" size={30} /></div><h3>Structured phonics curriculum</h3><p>Children learn how letters and sounds work together, so they can decode unfamiliar words instead of memorising them.</p></div>
            <div className="bx"><div className="ico"><Icon name="monitor" size={30} /></div><h3>One-to-one or small groups</h3><p>One-to-one, or small groups of 2 to 4 children, 2-3 times a week.</p></div>
            <div className="bx"><div className="ico"><Icon name="smile" size={30} /></div><h3>Paced to your child</h3><p>Because classes are small, lessons follow your child&apos;s progress, with regular parent updates.</p></div>
            <div className="bx w2"><div className="ico"><Icon name="globe" size={30} /></div><h3>Global classroom</h3><p>Families across six regions learn with us.</p></div>
            <div className="bx w2"><div className="ico"><Icon name="trend" size={30} /></div><h3>Practice and revision</h3><p>Regular practice with a focus on reading and spelling skills, one step at a time.</p></div>
          </div>
          <p className="center" style={{ marginTop: 36 }}><a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a></p>
        </div>
      </section>

      <CtaBand wa={wa} cta={s.ctaText} demo={demo} />
    </Shell>
  )
}
