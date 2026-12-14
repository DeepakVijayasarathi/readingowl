import Link from 'next/link'
import Shell from '@/components/Shell'
import ReviewForm from '@/components/ReviewForm'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Share Your Review',
  description: 'Tell us about your child\'s experience with Reading Owl.',
  robots: { index: false, follow: true },
  alternates: { canonical: '/share-your-review' },
}

export default function ShareReview() {
  return (
    <Shell>
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Share your review</nav>
        <h1>Share your <span className="grad">review</span></h1>
        <p>Your words help other parents choose with confidence. It takes a minute.</p>
      </div>
      <section className="sec"><div className="wrap" style={{ maxWidth: 640 }}><ReviewForm /></div></section>
    </Shell>
  )
}
