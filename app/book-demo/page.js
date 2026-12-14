import Link from 'next/link'
import { getSettings } from '@/lib/db'
import { waLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import DemoEmbed from '@/components/DemoEmbed'
import Icon from '@/components/Icon'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Book a Demo Class: One-to-One Online Phonics',
  description: 'Book a demo class for your child. Meet the teacher in a one-to-one live online phonics lesson and get a starting level recommendation.',
  alternates: { canonical: '/book-demo' },
}

const STEPS = [
  ['calendar', 'Choose a time', 'Pick a demo slot that suits your family and time zone.'],
  ['smile', 'Meet the teacher', 'Your child joins a one-to-one live demo class.'],
  ['target', 'Get your level', 'We suggest the right starting level and class timings.'],
]

export default async function BookDemo() {
  const s = await getSettings()
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Book a demo', '/book-demo']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Book a demo</nav>
        <h1>Book a <span className="grad">demo class</span></h1>
        <p>See how one-to-one live phonics works for your child.</p>
      </div>
      <section className="sec">
        <div className="wrap book-grid">
          <div className="book-side">
            <h2 className="t" style={{ textAlign: 'left' }}>What happens next</h2>
            {STEPS.map(([ic, t, d], i) => (
              <div key={t} className={`demo-step c${i}`}><span className="ico"><Icon name={ic} size={24} /></span><div><b>{t}</b><p>{d}</p></div></div>
            ))}
            <p className="ab-p">Not sure which level? <Link className="link" href="/#find-level">Take the quick level guide</Link>.</p>
          </div>
          <DemoEmbed wa={waLink(s, 'Hi Reading Owl! I would like to book a demo class for my child.')} />
        </div>
      </section>
    </Shell>
  )
}
