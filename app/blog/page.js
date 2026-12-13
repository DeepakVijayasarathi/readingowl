import Link from 'next/link'
import Icon from '@/components/Icon'
import { list } from '@/lib/db'
import { fmtDate } from '@/lib/format'
import { JsonLd, breadcrumbLd, readingTime } from '@/lib/seo'
import Shell from '@/components/Shell'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Phonics & Reading Blog for Parents',
  description: 'Practical phonics tips, games and reading advice for parents of young children.',
  alternates: { canonical: '/blog' },
}

export default async function Blog() {
  const posts = await list('posts', { publishedOnly: true })
  return (
    <Shell>
      <JsonLd data={breadcrumbLd([['Home', '/'], ['Blog', '/blog']])} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Blog</nav>
        <h1>Phonics &amp; Reading Blog</h1>
        <p>Practical tips, games and advice for parents.</p>
      </div>
      <section className="sec"><div className="wrap">
        <div className="grid">
          {posts.map(p => (
            <Link href={`/blog/${p.slug}`} className="post" key={p.id}>
              {p.coverImage ? <img src={p.coverImage} alt="" loading="lazy" /> : <div className="post-ph" aria-hidden="true"><Icon name="book" size={56} /></div>}
              <div className="post-b"><span className="tag">{p.category}</span><h2>{p.title}</h2><p>{p.excerpt}</p><small>{fmtDate(p.date)} · {readingTime(p.content)} min read</small></div>
            </Link>
          ))}
        </div>
        {!posts.length && <p className="center">No articles yet. Check back soon!</p>}
      </div></section>
    </Shell>
  )
}
