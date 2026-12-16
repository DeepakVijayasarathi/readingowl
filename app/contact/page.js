import Link from 'next/link'
import Icon from '@/components/Icon'
import { getSettings } from '@/lib/db'
import { waLink } from '@/lib/format'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import EnquiryForm from '@/components/EnquiryForm'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Contact Our Phonics Teachers',
  description: 'Contact The Reading Owl by WhatsApp, phone, email or our contact form to ask about our online phonics classes.',
  alternates: { canonical: '/contact' },
}

export default async function Contact() {
  const s = await getSettings()
  const wa = waLink(s)
  return (
    <Shell>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Contact', '/contact']]), { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact The Reading Owl' }]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Contact</nav>
        <h1>Get in touch</h1>
        <p>Ask us about classes, timings or which program suits your child.</p>
      </div>
      <section className="sec"><div className="wrap"><div className="contact-grid">
        <EnquiryForm waBase={`https://wa.me/${s.whatsapp}`} cta={s.ctaText} intent="contact-page" />
        <div className="contact-info">
          <h2 style={{ fontSize: '1.5rem' }}>Prefer to talk?</h2>
          <a className="btn" href="/book-demo"><Icon name="calendar" size={19} /> Book a demo</a>
          <a className="btn wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> {s.ctaText}</a>
          {s.phone && <a className="line" href={`tel:${s.phone}`}><Icon name="phone" size={18} /> {s.phone}</a>}
          {s.email && <a className="line" href={`mailto:${s.email}`}><Icon name="mail" size={18} /> {s.email}</a>}
          {s.instagram && <a className="line" href={s.instagram} target="_blank" rel="noreferrer"><Icon name="instagram" size={18} /> Instagram</a>}
          {s.facebook && <a className="line" href={s.facebook} target="_blank" rel="noreferrer"><Icon name="facebook" size={18} /> Facebook</a>}
        </div>
      </div></div></section>
    </Shell>
  )
}
