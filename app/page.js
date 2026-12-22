import Link from 'next/link'
import Icon from '@/components/Icon'
import Flag from '@/components/Flag'
import { getSettings, list } from '@/lib/db'
import { reelEmbed, waLink, fmtDate, SITE_URL } from '@/lib/format'
import { LOCATIONS } from '@/lib/locations'
import { JsonLd, orgLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import PoweredBy from '@/components/PoweredBy'
import LevelQuiz from '@/components/LevelQuiz'
import Reveal from '@/components/Reveal'
import CtaBand from '@/components/CtaBand'
import Reels from '@/components/Reels'
import ReviewsRoll from '@/components/ReviewsRoll'
import { APP_INSTALL } from '@/lib/links'

export const dynamic = 'force-dynamic'

const LETTERS = [['A', '6%', '14%', '0s', '4rem'], ['b', '44%', '4%', '-2s', '3rem'], ['C', '90%', '42%', '-4s', '4.5rem'], ['d', '4%', '66%', '-1s', '3.4rem'], ['S', '50%', '84%', '-3s', '3.6rem'], ['t', '84%', '82%', '-5s', '3rem']]


export default async function Home() {
  const [s, programs, reviews] = await Promise.all([
    getSettings(), list('programs', { publishedOnly: true }), list('reviews', { publishedOnly: true }),
  ])
  const wa = waLink(s)
  const demo = '/book-demo'
  const marquee = [...LOCATIONS, ...LOCATIONS]
  const words = s.heroTitle.split(' ')
  const head = words.slice(0, -2).join(' ')
  const tail = words.slice(-2).join(' ')

  return (
    <Shell>
      <JsonLd data={[orgLd(s), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: s.businessName, url: SITE_URL, publisher: { '@id': `${SITE_URL}/#org` }, inLanguage: 'en' }]} />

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


      <section id="programs" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Our classes</span><h2 className="t">A step-by-step journey to independent reading</h2>
            <p className="lead">Our online phonics classes for kids come in three levels, each building on the last: Alphabet Adventure (30 classes), Reading Rangers (40) and Book Buddies (35). Time per level varies with your child&apos;s pace.</p></Reveal>
          <div className="grid">
            {programs.map((p, i) => (
              <Reveal key={p.id} delay={i * 100}>
                <article className="card" style={{ height: '100%' }}>
                  <img className="feature-img sm" src={`/images/${p.slug}-realistic.webp`} alt={`${p.name} phonics programme`} width="1280" height="720" loading="lazy" />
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

      <section id="find-level" className="sec find-hi">
        <div className="wrap find-panel">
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

      <section id="student-access" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">For enrolled families</span><h2 className="t">Get the app or log in on the web</h2>
            <p className="lead">Join classes and see your schedule the way that suits you, with your Reading Owl student login.</p></Reveal>
          <div className="access">
            <Reveal>
              <div className="access-card app">
                <span className="ico"><Icon name="download" size={30} /></span>
                <h3>Download the app</h3>
                <p>Add it to your home screen on your phone. Free, no app store needed.</p>
                <a className="btn" href={APP_INSTALL} target="_blank" rel="noopener noreferrer" data-track="app_click"><Icon name="download" size={19} /> Download app</a>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="access-card web">
                <span className="ico"><Icon name="monitor" size={30} /></span>
                <h3>Log in on the web</h3>
                <p>Nothing to install. Sign in from the browser on your laptop, tablet or phone.</p>
                <a className="btn" href="https://meettomanage.cloud/login" target="_blank" rel="noopener noreferrer"><Icon name="user" size={19} /> Web login</a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="explore" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Explore more</span><h2 className="t">See how it all works</h2></Reveal>
          <div className="grid">
            <Link href="/how-it-works" className="card"><div className="ico"><Icon name="target" size={30} /></div><h3>How it works</h3><p>From your first demo to a confident reader: the steps, the teacher and what each class looks like.</p><span className="link">See how it works <Icon name="arrow" size={16} /></span></Link>
            <Link href="/app-and-games" className="card"><div className="ico"><Icon name="play" size={30} /></div><h3>App, games and reels</h3><p>The parent app, learning games and short clips from our classes.</p><span className="link">Take a look <Icon name="arrow" size={16} /></span></Link>
            <Link href="/shop" className="card"><div className="ico"><Icon name="book" size={30} /></div><h3>Story books and worksheets</h3><p>Specially created story books and worksheets to practise at home.</p><span className="link">Visit the shop <Icon name="arrow" size={16} /></span></Link>
            <Link href="/subjects" className="card"><div className="ico"><Icon name="pencil" size={30} /></div><h3>Four subjects</h3><p>Phonics, grammar, creative writing and public speaking. Hindi is coming soon.</p><span className="link">See the subjects <Icon name="arrow" size={16} /></span></Link>
            <Link href="/where-we-teach" className="card"><div className="ico"><Icon name="globe" size={30} /></div><h3>Where we teach</h3><p>Live online classes for families in six countries.</p><span className="link">Find your country <Icon name="arrow" size={16} /></span></Link>
            <Link href="/faq" className="card"><div className="ico"><Icon name="help" size={30} /></div><h3>Questions parents ask</h3><p>Answers about classes, levels and getting started.</p><span className="link">Read the FAQ <Icon name="arrow" size={16} /></span></Link>
          </div>
        </div>
      </section>

      <CtaBand wa={wa} cta={s.ctaText} demo={demo} />
    </Shell>
  )
}
