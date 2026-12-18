import Link from 'next/link'
import Faq from '@/components/Faq'
import { JsonLd, breadcrumbLd, faqLd } from '@/lib/seo'
import { getSettings, list } from '@/lib/db'
import { waLink } from '@/lib/format'
import { PAGE_META } from '@/lib/pageMeta'
import Shell from '@/components/Shell'
import CtaBand from '@/components/CtaBand'
import Reveal from '@/components/Reveal'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/faq'].title,
  description: PAGE_META['/faq'].description,
  alternates: { canonical: '/faq' },
}

export default async function FaqPage() {
  const [s, faqs] = await Promise.all([getSettings(), list('faqs', { publishedOnly: true })])
  return (
    <Shell>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['FAQ', '/faq']]), faqLd(faqs)]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › FAQ</nav>
        <h1>Questions <span className="grad">parents ask</span></h1>
        <p>Answers about our classes, levels and getting started.</p>
      </div>
      <section className="sec">
        <div className="wrap">
          {faqs.length ? <Faq items={faqs} /> : <p className="center">Have a question? <Link href="/contact">Contact us</Link>.</p>}
        </div>
      </section>
      <CtaBand wa={waLink(s)} cta={s.ctaText} demo="/book-demo" />
    </Shell>
  )
}
