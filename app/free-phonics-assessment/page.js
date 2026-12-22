import Link from 'next/link'
import Icon from '@/components/Icon'
import Shell from '@/components/Shell'
import LevelQuiz from '@/components/LevelQuiz'
import Faq from '@/components/Faq'
import CtaBand from '@/components/CtaBand'
import { getSettings } from '@/lib/db'
import { waLink, SITE_URL } from '@/lib/format'
import { JsonLd, breadcrumbLd, faqLd } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Free Phonics Assessment for Kids Online',
  description: 'Try a free online phonics starting-level check for your child. Identify a likely learning stage and book a live demo for a teacher recommendation.',
  alternates: { canonical: '/free-phonics-assessment' },
  openGraph: { images: ['/opengraph-image'], title: 'Free Phonics Assessment for Kids', description: 'Answer one simple question to find a likely phonics starting level for your child.', url: '/free-phonics-assessment' },
}

const FAQS = [
  { id: 'a1', question: 'Is this a formal reading assessment?', answer: 'No. This quick check is a general starting-point guide, not a diagnosis or formal educational assessment. A teacher can observe your child more closely during a live demo.' },
  { id: 'a2', question: 'What age is the phonics check for?', answer: 'It is designed for young learners from around age 3.5 who are beginning letter sounds, blending or early independent reading.' },
  { id: 'a3', question: 'What happens after I choose a level?', answer: 'You can review the suggested class, message Reading Owl or book a free live demo. There is no payment required for the demo.' },
  { id: 'a4', question: 'What if my child is between two levels?', answer: 'Choose the statement that best describes what your child can do without help. The teacher can check individual skills and recommend the most suitable starting point.' },
]

export default async function AssessmentPage() {
  const settings = await getSettings()
  const path = '/free-phonics-assessment'
  const webPage = { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${SITE_URL}${path}#webpage`, name: metadata.title, description: metadata.description, url: SITE_URL + path, isPartOf: { '@id': `${SITE_URL}/#website` }, about: { '@type': 'Thing', name: 'Phonics assessment for children' }, audience: { '@type': 'PeopleAudience', suggestedMinAge: 3.5 }, inLanguage: 'en' }
  return <Shell>
    <JsonLd data={[webPage, faqLd(FAQS), breadcrumbLd([['Home', '/'], ['Free phonics assessment', path]])]} />
    <div className="page-hero"><nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Free phonics assessment</nav><span className="eyebrow">Free starting-level check</span><h1>Free Online Phonics Assessment for Kids</h1><p>Answer one simple question to find your child&apos;s likely phonics starting level. It takes less than a minute.</p></div>
    <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}><LevelQuiz waBase={`https://wa.me/${settings.whatsapp}`} /><p className="assessment-note"><Icon name="shield" size={20} /><span><b>A helpful guide, not a diagnosis.</b> Children&apos;s skills can vary within a level. A live teacher observation is the best way to confirm where to begin.</span></p></div></section>
    <section className="sec alt"><div className="wrap"><span className="eyebrow">What the check considers</span><h2 className="t">Three stages of early reading development</h2><div className="grid" style={{ marginTop: 32 }}>
      <article className="card"><div className="ico"><Icon name="speaker" size={28} /></div><h3>Letter sounds</h3><p>Recognising letters and saying the sounds they commonly represent.</p><Link className="link" href="/classes/alphabet-adventure">Explore the beginner level →</Link></article>
      <article className="card"><div className="ico"><Icon name="target" size={28} /></div><h3>Blending words</h3><p>Joining individual sounds smoothly to decode unfamiliar words.</p><Link className="link" href="/blog/beginner-phonics-and-blending-guide">Read the blending guide →</Link></article>
      <article className="card"><div className="ico"><Icon name="book" size={28} /></div><h3>Reading patterns</h3><p>Using digraphs, vowel patterns and spelling knowledge in connected text.</p><Link className="link" href="/classes/book-buddies">Explore advanced phonics →</Link></article>
    </div></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}><h2 className="t">Phonics assessment questions parents ask</h2><div style={{ marginTop: 30 }}><Faq items={FAQS} /></div></div></section>
    <CtaBand demo="/book-demo" wa={waLink(settings, 'Hi Reading Owl! I completed the phonics level check and would like a teacher recommendation.')} cta="Ask about the result" title="Confirm your child’s starting level with a teacher" text="Book a free live demo. No payment is needed and there is no obligation to enrol." />
  </Shell>
}
