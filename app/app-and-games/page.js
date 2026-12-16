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
import { APP_INSTALL } from '@/lib/links'

export const dynamic = 'force-dynamic'

const FEATURES = [
  ['play', 'Learning games', ['Phonics practice through games your child actually wants to play.', 'Teachers celebrate good work live in class.']],
  ['calendar', 'Parent app', ['Class schedule, updates and reminders in one place.', 'Progress and certificates your child earns.', 'Assignments and learning resources.', 'Pay fees online.']],
  ['message', 'Ask a Doubt', ['Your child gets instant help with questions between classes from our built-in assistant.']],
  ['shield', 'Safe and simple', ['Your own secure Reading Owl Phonics login.', 'Parents, teachers and staff each see only what they need.']],
]
export const metadata = {
  title: PAGE_META['/app-and-games'].title,
  description: PAGE_META['/app-and-games'].description,
  alternates: { canonical: '/app-and-games' },
}

export default async function AppAndGames() {
  const [s, reelsRaw] = await Promise.all([getSettings(), list('reels', { publishedOnly: true })])
  const reels = reelsRaw.map(r => ({ ...r, embed: reelEmbed(r.url) })).filter(r => r.embed)
  const wa = waLink(s)
  const demo = '/book-demo'
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['App and games', '/app-and-games']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › App and games</nav>
        <h1>App, games <span className="grad">and reels</span></h1>
        <p>Everything that makes learning with Reading Owl feel like play.</p>
      </div>

      <section id="owl-phonics" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Reading Owl Phonics</span><h2 className="t">Reading Owl Phonics: learning that feels like play</h2>
            <p className="lead">A complete learning experience for your child: live classes, fun games and a parent app, all under the Reading Owl Phonics name.</p></Reveal>
          <Reveal>
            <div className="live-head">
              <span className="ico"><Icon name="monitor" size={28} /></span>
              <h3>Live online classes</h3>
              <ul>
                <li>Join in one tap from a phone, tablet or laptop, with no download and no sign-up.</li>
                <li>Your child sees the teacher, the whiteboard and shared screens, and can raise a hand and chat.</li>
                <li>Works smoothly on mobile, with a layout like the video calls you already know.</li>
                <li>Your child waits in a safe lobby until the teacher lets them in.</li>
              </ul>
            </div>
          </Reveal>
          <div className="shots" style={{ marginTop: 20, marginBottom: 20 }}>
            <Reveal><figure className="shot"><img src="/images/classroom-live.webp" alt="Live online phonics class with the teacher showing a letter card and the child learning" width="1140" height="1050" loading="lazy" /><figcaption><b>See and hear the teacher</b> Your child joins live and learns face to face.</figcaption></figure></Reveal>
            <Reveal delay={120}><figure className="shot"><img src="/images/classroom-board.webp" alt="Live class with an interactive whiteboard where the child blends the sounds c-a-t" width="1140" height="1050" loading="lazy" /><figcaption><b>Interactive whiteboard</b> Blend sounds, draw and play together on a shared board.</figcaption></figure></Reveal>
          </div>
          <div className="feat">
            {FEATURES.map(([ic, t, items], i) => (
              <Reveal key={t} delay={i * 80}>
                <div className={`feat-card c${i}`}>
                  <span className="ico"><Icon name={ic} size={28} /></span>
                  <h3>{t}</h3>
                  <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="center" style={{ marginTop: 36 }}><a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a></p>
        </div>
      </section>

      <section id="mobile-app" className="sec">
        <div className="wrap band">
          <Reveal>
            <span className="eyebrow">Mobile app</span>
            <h2 className="t">Everything for your child, in your pocket</h2>
            <p className="ab-p">See what is next, join class in one tap and keep track of your child&apos;s learning from your phone.</p>
            <ul>
              <li>See your child&apos;s next class and join in one tap</li>
              <li>Class schedule, updates and reminders in one place</li>
              <li>Progress and certificates your child earns</li>
              <li>Assignments, learning resources and online fee payment</li>
              <li>Instant help with doubts between classes</li>
            </ul>
            <p className="ab-p">Add the app to your home screen. It is free and needs no app store. Enrolled families sign in with their Reading Owl student login.</p>
            <div className="row" style={{ marginTop: 24 }}><a className="btn" href={APP_INSTALL} target="_blank" rel="noopener noreferrer" data-track="app_click"><Icon name="download" size={19} /> Download app</a><a className="btn ghost" href={demo}><Icon name="calendar" size={19} /> Book a demo</a><a className="btn ghost" href="https://meettomanage.cloud/login" target="_blank" rel="noopener noreferrer"><Icon name="user" size={19} /> Student login</a></div>
            <PoweredBy />
          </Reveal>
          <Reveal delay={120}>
            <div className="phones">
              <img className="phonics-app-preview" src="/images/phonics-parent-app.webp" alt="Reading Owl parent app: home screen with the next class and a Join class button, and the upcoming classes schedule" width="1140" height="1050" loading="lazy" />
            </div>
          </Reveal>
        </div>
      </section>

      <section id="reels" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Watch &amp; learn</span><h2 className="t">See us in action</h2>
            <p className="lead">Short reels from our classes and reading tips for parents.</p></Reveal>
          {reels.length ? <Reels reels={reels} /> : <p className="center"><a className="btn" href={s.instagram} target="_blank" rel="noreferrer">Watch our reels on Instagram</a></p>}
          <p className="center" style={{ marginTop: 28 }}><a className="link" href={s.instagram} target="_blank" rel="noreferrer">Follow us on Instagram <Icon name="arrow" size={16} /></a></p>
        </div>
      </section>

      <section id="play" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Try it</span><h2 className="t">Play with phonics right here</h2>
            <p className="lead">A little taste of how we make learning to read playful. Turn your sound on!</p></Reveal>
          <Playground />
        </div>
      </section>

      <CtaBand wa={wa} cta={s.ctaText} demo={demo} />
    </Shell>
  )
}
