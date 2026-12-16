import Link from 'next/link'
import Icon from '@/components/Icon'
import Flag from '@/components/Flag'
import WorldMap from '@/components/WorldMap'
import { getSettings, list } from '@/lib/db'
import { reelEmbed, waLink, fmtDate, SITE_URL } from '@/lib/format'
import { LOCATIONS } from '@/lib/locations'
import { JsonLd, orgLd, faqLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import PoweredBy from '@/components/PoweredBy'
import DemoEmbed from '@/components/DemoEmbed'
import DemoSide from '@/components/DemoSide'
import LevelQuiz from '@/components/LevelQuiz'
import Reveal from '@/components/Reveal'
import Reels from '@/components/Reels'
import ReviewsRoll from '@/components/ReviewsRoll'
import Faq from '@/components/Faq'
import EnquiryForm from '@/components/EnquiryForm'
import { SUBJECTS } from '@/lib/subjects'
import { APP_INSTALL } from '@/lib/links'

export const dynamic = 'force-dynamic'

const LETTERS = [['A', '6%', '14%', '0s', '4rem'], ['b', '44%', '4%', '-2s', '3rem'], ['C', '90%', '42%', '-4s', '4.5rem'], ['d', '4%', '66%', '-1s', '3.4rem'], ['S', '50%', '84%', '-3s', '3.6rem'], ['t', '84%', '82%', '-5s', '3rem']]


const FEATURES = [
  ['play', 'Learning games', ['Phonics practice through games your child actually wants to play.', 'Teachers celebrate good work live in class.']],
  ['calendar', 'Parent app', ['Class schedule, updates and reminders in one place.', 'Progress and certificates your child earns.', 'Assignments and learning resources.', 'Pay fees online.']],
  ['message', 'Ask a Doubt', ['Your child gets instant help with questions between classes from our built-in assistant.']],
  ['shield', 'Safe and simple', ['Your own secure Reading Owl Phonics login.', 'Parents, teachers and staff each see only what they need.']],
]

export default async function Home() {
  const [s, programs, reviews, faqs] = await Promise.all([
    getSettings(), list('programs', { publishedOnly: true }), list('reviews', { publishedOnly: true }), list('faqs', { publishedOnly: true }),
  ])
  const wa = waLink(s)
  const demo = '#book-demo'
  const marquee = [...LOCATIONS, ...LOCATIONS]
  const words = s.heroTitle.split(' ')
  const head = words.slice(0, -2).join(' ')
  const tail = words.slice(-2).join(' ')

  return (
    <Shell>
      <JsonLd data={[orgLd(s), faqLd(faqs), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: s.businessName, url: SITE_URL, publisher: { '@id': `${SITE_URL}/#org` }, inLanguage: 'en' }]} />

      <div className="hero">
        <div className="blob b1" /><div className="blob b2" />
        {LETTERS.map(([c, l, t, d, fs]) => <span key={c + l} className="letter" aria-hidden="true" style={{ left: l, top: t, animationDelay: d, fontSize: fs }}>{c}</span>)}
        <div className="hero-in">
          <div>
            <span className="pill"><Icon name="owl" size={18} /> Live Online Phonics. Learn Sounds. Read Words.</span>
            <h1>{head} <span className="grad">{tail}</span></h1>
            <p className="sub">{s.heroText}</p>
            <div className="row">
              <a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a>
              <a className="btn wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> <span><span className="hide-m">Enquire on </span>WhatsApp</span></a>
            </div>
            <div className="glass-stats">
              <div><Icon name="monitor" size={22} /><b>Live classes</b><span>One-to-one or small group</span></div>
              <div><Icon name="target" size={22} /><b>3 levels</b><span>105 structured classes</span></div>
              <div><Icon name="globe" size={22} /><b>6 countries</b><span>One global classroom</span></div>
            </div>
          </div>
          <div className="hero-art">
            <img className="hero-owl" src="/logo/reading-owl-orange.webp" alt="The Reading Owl – an owl with glasses reading a book" width="380" height="324" fetchPriority="high" />
            <span className="badge-float bf1"><Icon name="book" size={18} /> Sounds to Words</span>
            <span className="badge-float bf2"><Icon name="smile" size={18} /> Happy readers</span>
          </div>
        </div>
        <svg className="wave" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 35c240 50 480 50 720 15S1200 0 1440 30v40H0z" fill="#1f2a44" /></svg>
      </div>

      <div className="marq" aria-label="Countries we teach in">
        <div className="marq-t">{marquee.map((l, i) => <span key={i}><Flag code={l.code} size={26} />{l.name}</span>)}</div>
      </div>

      <div className="trust" aria-label="Why families choose Reading Owl">
        {[['users', 'Live online classes', 'One-to-one or small group'], ['target', '3 structured levels', '105 classes in total'], ['smile', 'From 3.5 years', 'Gentle, playful start'], ['calendar', 'Free demo class', 'No payment needed']].map(([ic, t, d]) => (
          <div key={t} className="trust-i"><Icon name={ic} size={22} /><span><b>{t}</b><small>{d}</small></span></div>
        ))}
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

      <section id="programs" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Our classes</span><h2 className="t">A step-by-step journey to independent reading</h2>
            <p className="lead">Three levels, each building on the last: Alphabet Adventure (30 classes), Reading Rangers (40) and Book Buddies (35). Time per level varies with your child&apos;s pace.</p></Reveal>
          <div className="grid">
            {programs.map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <article className="card" style={{ height: '100%' }}>
                  <img className="feature-img sm" src={`/images/${p.slug}-realistic.webp`} alt={`${p.name} phonics programme`} loading="lazy" />
                  <div className="ico"><Icon name={p.icon} size={30} /></div>
                  <h3>{p.name}</h3>
                  {p.age && <span className="tag">Ages {p.age}</span>}
                  <p>{p.description}</p>
                  <Link className="link" href={`/classes/${p.slug}`}>Learn more <Icon name="arrow" size={16} /></Link>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="center" style={{ marginTop: 36 }}><a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a></p>
        </div>
      </section>

      <section id="subjects" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">More than phonics</span><h2 className="t">Four subjects, one friendly classroom</h2>
            <p className="lead">Phonics is where reading begins. As your child grows, they can carry on with grammar, creative writing and public speaking with the same teachers.</p></Reveal>
          <div className="grid">
            {SUBJECTS.map(x => (
              <Link key={x.id} href={`/subjects#${x.id}`} className="card">
                <div className="ico"><Icon name={x.icon} size={30} /></div><h3>{x.name}</h3><p>{x.short}</p>
                <span className="link">Learn more <Icon name="arrow" size={16} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="find-level" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Find your level</span><h2 className="t">Not sure where your child should start?</h2>
            <p className="lead">Answer one quick question and we will suggest a starting level. <Link href="/free-phonics-assessment">Open the full assessment guide</Link>.</p></Reveal>
          <Reveal delay={100}><LevelQuiz waBase={`https://wa.me/${s.whatsapp}`} /></Reveal>
        </div>
      </section>

      {reviews.length > 0 && (
        <section id="reviews" className="sec">
          <div className="wrap">
            <Reveal><span className="eyebrow">Testimonials</span><h2 className="t">What parents say</h2>
            <p className="lead">Real feedback shared by Reading Owl parents.</p></Reveal>
            <div style={{ marginTop: 40 }}><ReviewsRoll reviews={reviews} /></div>
          </div>
        </section>
      )}

      <section id="explore" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Explore more</span><h2 className="t">See how it all works</h2></Reveal>
          <div className="grid">
            <Link href="/how-it-works" className="card"><div className="ico"><Icon name="target" size={30} /></div><h3>How it works</h3><p>From your first demo to a confident reader: the steps, the teacher and what each class looks like.</p><span className="link">See how it works <Icon name="arrow" size={16} /></span></Link>
            <Link href="/app-and-games" className="card"><div className="ico"><Icon name="play" size={30} /></div><h3>App, games and reels</h3><p>The parent app, learning games and short clips from our classes.</p><span className="link">Take a look <Icon name="arrow" size={16} /></span></Link>
            <Link href="/shop" className="card"><div className="ico"><Icon name="book" size={30} /></div><h3>Story books and worksheets</h3><p>Specially created story books and worksheets to practise at home.</p><span className="link">Visit the shop <Icon name="arrow" size={16} /></span></Link>
          </div>
          <Reveal>
            <div className="app-strip">
              <div><h3>Get the Reading Owl app</h3><p>For enrolled families: join classes and see your schedule from your home screen. Free, no app store needed.</p></div>
              <a className="btn" href={APP_INSTALL} target="_blank" rel="noopener noreferrer" data-track="app_click"><Icon name="download" size={19} /> Download app</a>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="where" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Worldwide</span><h2 className="t">Online phonics classes across the world</h2>
            <p className="lead">Live online classes mean your child can learn from home, wherever you are. Pick your country to see how we teach families there.</p></Reveal>
          <Reveal><WorldMap /></Reveal>
          <div className="loc-grid">
            {LOCATIONS.map(l => <Link key={l.slug} className="loc" href={`/online-phonics-classes/${l.slug}`}><Flag code={l.code} name={l.name} size={44} /><span>{l.name}<small>{l.tz.split(' (')[0]}</small></span></Link>)}
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section id="faq" className="sec alt">
          <div className="wrap"><Reveal><span className="eyebrow">FAQ</span><h2 className="t">Questions parents ask</h2></Reveal><div style={{ marginTop: 34 }}><Faq items={faqs} /></div></div>
        </section>
      )}

      <section id="book-demo" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Book a demo</span><h2 className="t">Meet the teacher in a live demo class</h2>
            <p className="lead">Choose a time that suits your family. Your child joins a live demo class and we suggest the right starting level.</p></Reveal>
          <div className="book-grid">
            <DemoSide s={s} wa={waLink(s, 'Hi Reading Owl! I would like to book a demo class for my child.')} />
            <Reveal delay={120}><DemoEmbed wa={waLink(s, 'Hi Reading Owl! I would like to book a demo class for my child.')} /></Reveal>
          </div>
        </div>
      </section>
    </Shell>
  )
}
