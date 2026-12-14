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
import LevelQuiz from '@/components/LevelQuiz'
import Reveal from '@/components/Reveal'
import Reels from '@/components/Reels'
import Faq from '@/components/Faq'
import EnquiryForm from '@/components/EnquiryForm'
import Playground from '@/components/Playground'

export const dynamic = 'force-dynamic'

const LETTERS = [['A', '6%', '14%', '0s', '4rem'], ['b', '44%', '4%', '-2s', '3rem'], ['C', '90%', '42%', '-4s', '4.5rem'], ['d', '4%', '66%', '-1s', '3.4rem'], ['S', '50%', '84%', '-3s', '3.6rem'], ['t', '84%', '82%', '-5s', '3rem']]


const FEATURES = [
  ['play', 'Learning games', ['Phonics practice through games your child actually wants to play.', 'Teachers celebrate good work live in class.']],
  ['calendar', 'Parent app', ['Class schedule, updates and reminders in one place.', 'Progress and certificates your child earns.', 'Assignments and learning resources.', 'Pay fees online.']],
  ['message', 'Ask a Doubt', ['Your child gets instant help with questions between classes from our built-in assistant.']],
  ['shield', 'Safe and simple', ['Your own secure Owl Phonics login.', 'Parents, teachers and staff each see only what they need.']],
]

export default async function Home() {
  const [s, programs, reelsRaw, reviews, posts, faqs] = await Promise.all([
    getSettings(), list('programs', { publishedOnly: true }), list('reels', { publishedOnly: true }),
    list('reviews', { publishedOnly: true }), list('posts', { publishedOnly: true }), list('faqs', { publishedOnly: true }),
  ])
  const reels = reelsRaw.map(r => ({ ...r, embed: reelEmbed(r.url) })).filter(r => r.embed)
  const wa = waLink(s)
  const demo = '#book-demo'
  const marquee = [...LOCATIONS, ...LOCATIONS]
  const words = s.heroTitle.split(' ')
  const head = words.slice(0, -2).join(' ')
  const tail = words.slice(-2).join(' ')

  return (
    <Shell>
      <JsonLd data={[orgLd(s), faqLd(faqs), { '@context': 'https://schema.org', '@type': 'WebSite', name: s.businessName, url: SITE_URL }]} />

      <div className="hero">
        <div className="blob b1" /><div className="blob b2" />
        {LETTERS.map(([c, l, t, d, fs]) => <span key={c + l} className="letter" aria-hidden="true" style={{ left: l, top: t, animationDelay: d, fontSize: fs }}>{c}</span>)}
        <div className="hero-in">
          <div>
            <span className="pill"><Icon name="owl" size={18} /> 1:1 Online Phonics. Learn Sounds. Read Words.</span>
            <h1>{head} <span className="grad">{tail}</span></h1>
            <p className="sub">{s.heroText}</p>
            <div className="row">
              <a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a>
              <a className="btn wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> <span><span className="hide-m">Enquire on </span>WhatsApp</span></a>
            </div>
            <div className="glass-stats">
              <div><Icon name="monitor" size={22} /><b>1:1 classes</b><span>Live, from 3.5 years</span></div>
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
        {[['users', '1:1 live classes', 'One teacher, one child'], ['target', '3 structured levels', '105 classes in total'], ['smile', 'From 3.5 years', 'Gentle, playful start'], ['calendar', 'Free demo class', 'No payment needed']].map(([ic, t, d]) => (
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

      <section id="find-level" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Find your level</span><h2 className="t">Not sure where your child should start?</h2>
            <p className="lead">Answer one quick question and we will suggest a starting level.</p></Reveal>
          <Reveal delay={100}><LevelQuiz waBase={`https://wa.me/${s.whatsapp}`} /></Reveal>
        </div>
      </section>

      <section id="book-demo" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Book a demo</span><h2 className="t">Meet the teacher in a one-to-one demo</h2>
            <p className="lead">Choose a time that suits your family. Your child joins a live demo class and we suggest the right starting level.</p></Reveal>
          <div className="book-grid">
            <div className="book-side">
              {[['calendar', 'Choose a time', 'Pick a slot that suits your family and time zone.'], ['smile', 'Meet the teacher', 'Your child joins a one-to-one live demo class.'], ['target', 'Get your level', 'We suggest the right starting level and class timings.']].map(([ic, t, d], i) => (
                <Reveal key={t} delay={i * 90}><div className={`demo-step c${i}`}><span className="ico"><Icon name={ic} size={24} /></span><div><b>{t}</b><p>{d}</p></div></div></Reveal>
              ))}
            </div>
            <Reveal delay={120}><DemoEmbed wa={waLink(s, 'Hi Reading Owl! I would like to book a demo class for my child.')} /></Reveal>
          </div>
        </div>
      </section>

      <section className="sec dark how-section">
        <div className="wrap">
          <Reveal><span className="eyebrow" style={{ color: 'var(--y)' }}>Their reading story</span><h2 className="t">From first sounds to a confident reader</h2>
            <p className="lead">Every child&apos;s journey unfolds one joyful step at a time—with patient, personal guidance in every class.</p></Reveal>
          <div className="flow">
            {[
              ['speaker', 'Discover every sound', 'Your child learns to recognise letters and say their sounds through playful, one-to-one activities.'],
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
          <Reveal><img className="feature-img live-class-img" src="/images/live-online-class-realtime.webp" alt="Teacher and child enjoying a real-time one-to-one online phonics class" loading="lazy" /></Reveal>
          <Reveal delay={120}>
            <span className="eyebrow">What we offer</span>
            <h2 className="t">One teacher. One child. Full attention.</h2>
            <ul>
              <li>One-to-one (1:1) live online classes, two to three per week</li><li>Your child gets the teacher&apos;s full, personalised attention</li><li>Digital worksheets</li>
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
            <h2 className="t">Patient, personal, one child at a time</h2>
            <p className="ab-p">Every class is one teacher with one child, so lessons move at your child&apos;s pace and no one gets left behind.</p>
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

      <section id="owl-phonics" className="sec alt">
        <div className="wrap">
          <Reveal><span className="eyebrow">Owl Phonics</span><h2 className="t">Owl Phonics: learning that feels like play</h2>
            <p className="lead">A complete learning experience for your child: live classes, fun games and a parent app, all under the Owl Phonics name.</p></Reveal>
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
            <Reveal><figure className="shot"><img src="/images/classroom-live.webp" alt="Live one-to-one phonics class with the teacher showing a letter card and the child learning" width="1448" height="1086" loading="lazy" /><figcaption><b>See and hear the teacher</b> Your child joins live and learns face to face.</figcaption></figure></Reveal>
            <Reveal delay={120}><figure className="shot"><img src="/images/classroom-board.webp" alt="Live class with an interactive whiteboard where the child blends the sounds c-a-t" width="1448" height="1086" loading="lazy" /><figcaption><b>Interactive whiteboard</b> Blend sounds, draw and play together on a shared board.</figcaption></figure></Reveal>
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
            <div className="row" style={{ marginTop: 24 }}><a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a></div>
            <PoweredBy />
          </Reveal>
          <Reveal delay={120}>
            <div className="phones">
              <div className="phone p1"><img src="/images/app-home.webp" alt="Parent app home screen showing the next class and a Join class button" width="390" height="844" loading="lazy" /></div>
              <div className="phone p2"><img src="/images/app-classes.webp" alt="Parent app class schedule with upcoming classes" width="390" height="844" loading="lazy" /></div>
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
            <div className="bx"><div className="ico"><Icon name="monitor" size={30} /></div><h3>1:1 live classes</h3><p>Every class is one teacher with one child, 2-3 times a week.</p></div>
            <div className="bx"><div className="ico"><Icon name="smile" size={30} /></div><h3>Paced to your child</h3><p>Because it is one-to-one, lessons follow your child&apos;s progress, with regular parent updates.</p></div>
            <div className="bx w2"><div className="ico"><Icon name="globe" size={30} /></div><h3>Global classroom</h3><p>Families across six regions learn with us.</p></div>
            <div className="bx w2"><div className="ico"><Icon name="trend" size={30} /></div><h3>Practice and revision</h3><p>Regular practice with a focus on reading and spelling skills, one step at a time.</p></div>
          </div>
          <p className="center" style={{ marginTop: 36 }}><a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a></p>
        </div>
      </section>

      <section id="play" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Try it</span><h2 className="t">Play with phonics right here</h2>
            <p className="lead">A little taste of how we make learning to read playful. Turn your sound on!</p></Reveal>
          <Playground />
        </div>
      </section>

      {reviews.length > 0 && (
        <section id="reviews" className="sec">
          <div className="wrap">
            <Reveal><span className="eyebrow">Testimonials</span><h2 className="t">What parents say</h2></Reveal>
            <div className="rev-grid" style={{ marginTop: 40 }}>
              {reviews.map((r, i) => (
                <Reveal key={r.id} delay={i * 80}>
                  <blockquote className="review" style={{ height: '100%' }}>
                    <div className="stars" role="img" aria-label={`${r.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map(n => <Icon key={n} name={n <= (r.rating || 5) ? 'star' : 'star-o'} size={18} />)}</div>
                    <p>{r.text}</p>
                    <footer><span className="avatar">{r.name[0]}</span><span><b>{r.name}</b>{r.location && <><br /><small>{r.location}</small></>}</span>{r.source && <span className="src">{r.source}</span>}</footer>
                  </blockquote>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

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

      {posts.length > 0 && (
        <section id="blog" className="sec">
          <div className="wrap">
            <Reveal><span className="eyebrow">Parent corner</span><h2 className="t">From our blog</h2>
              <p className="lead">Reading tips and phonics ideas for parents.</p></Reveal>
            <div className="grid">
              {posts.slice(0, 3).map(p => (
                <Link href={`/blog/${p.slug}`} className="post" key={p.id}>
                  {p.coverImage ? <img src={p.coverImage} alt="" loading="lazy" /> : <div className="post-ph" aria-hidden="true"><Icon name="book" size={56} /></div>}
                  <div className="post-b"><span className="tag">{p.category}</span><h3>{p.title}</h3><p>{p.excerpt}</p><small>{fmtDate(p.date)}</small></div>
                </Link>
              ))}
            </div>
            <p className="center" style={{ marginTop: 28 }}><Link className="link" href="/blog">Read all articles <Icon name="arrow" size={16} /></Link></p>
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section id="faq" className="sec alt">
          <div className="wrap"><Reveal><span className="eyebrow">FAQ</span><h2 className="t">Questions parents ask</h2></Reveal><div style={{ marginTop: 34 }}><Faq items={faqs} /></div></div>
        </section>
      )}

      <section id="contact" className="sec">
        <div className="wrap">
          <Reveal><span className="eyebrow">Contact us</span><h2 className="t">Get in touch</h2>
            <p className="lead">Tell us a little about your child and we will get in touch.</p></Reveal>
          <div className="contact-grid">
            <EnquiryForm waBase={`https://wa.me/${s.whatsapp}`} cta={s.ctaText} />
            <div className="contact-info">
              <h3>Prefer to talk?</h3>
              <a className="btn" href={demo}><Icon name="calendar" size={19} /> Book a demo</a>
              <a className="btn wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> {s.ctaText}</a>
              {s.phone && <a className="line" href={`tel:${s.phone}`}><Icon name="phone" size={18} /> {s.phone}</a>}
              {s.email && <a className="line" href={`mailto:${s.email}`}><Icon name="mail" size={18} /> {s.email}</a>}
              {s.instagram && <a className="line" href={s.instagram} target="_blank" rel="noreferrer"><Icon name="instagram" size={18} /> Instagram</a>}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}
