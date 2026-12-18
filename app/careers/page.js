import Link from 'next/link'
import { JsonLd, breadcrumbLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import CareerForm from '@/components/CareerForm'
import { PAGE_META } from '@/lib/pageMeta'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/careers'].title,
  description: PAGE_META['/careers'].description,
  alternates: { canonical: '/careers' },
}

export default function Careers() {
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Careers', '/careers']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Careers</nav>
        <h1>Work <span className="grad">with us</span></h1>
        <p>Interested in teaching young readers with Reading Owl? Send us your details and resume.</p>
      </div>
      <section className="sec"><div className="wrap career-wrap"><CareerForm /></div></section>
    </Shell>
  )
}
