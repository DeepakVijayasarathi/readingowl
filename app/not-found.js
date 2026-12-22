import Link from 'next/link'
import Shell from '@/components/Shell'

export const metadata = { title: 'Page not found', alternates: {}, robots: { index: false, follow: false } }

export default function NotFound() {
  return (
    <Shell>
      <div className="page-hero" data-404>
        <h1>Page not found</h1>
        <p>The page you were looking for does not exist or has moved.</p>
        <p style={{ marginTop: 18 }}><Link className="btn" href="/">Back to home</Link> <Link className="btn ghost" href="/blog">Read our blog</Link></p>
      </div>
    </Shell>
  )
}
