import Link from 'next/link'
import { list } from '@/lib/db'
import { fmtDate, SITE_URL } from '@/lib/format'
import { JsonLd, breadcrumbLd, readingTime } from '@/lib/seo'
import Shell from '@/components/Shell'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Phonics & Reading Blog for Parents',
  description: 'Explore practical phonics tips, reading activities and expert guidance to help young children build confidence and learn to read at home.',
  alternates: { canonical: '/blog' },
}

const imageFor = p => p?.coverImage || ({ Activities: '/images/blog/phonics-games-at-home-realistic.webp', 'Parent Guide': '/images/reading-growth-story-realistic.webp', 'Spelling Patterns': '/images/why-phonics-realistic.webp' }[p?.category] || '/images/blog/what-is-phonics-realistic.webp')

export default async function Blog({ searchParams }) {
  searchParams = await searchParams
  const allPosts = await list('posts', { publishedOnly: true })
  const categories = [...new Set(allPosts.map(p => p.category).filter(Boolean))].sort()
  const active = categories.includes(searchParams?.category) ? searchParams.category : ''
  const posts = active ? allPosts.filter(p => p.category === active) : allPosts
  const [featured, ...rest] = posts
  const collectionLd = { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${SITE_URL}/blog#collection`, name: active ? `${active} Articles` : 'Phonics & Reading Blog', description: metadata.description, url: `${SITE_URL}/blog`, inLanguage: 'en', mainEntity: { '@type': 'ItemList', numberOfItems: posts.length, itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/blog/${p.slug}`, name: p.title })) } }
  return (
    <Shell>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Blog', '/blog']]), collectionLd]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Blog</nav>
        <h1>Phonics &amp; Reading Blog</h1>
        <p>Clear, practical guidance to help your child read with confidence.</p>
      </div>
      <section className="sec"><div className="wrap">
        <nav className="blog-cats" aria-label="Blog categories">
          <Link href="/blog" className={!active ? 'active' : ''}>All articles</Link>
          {categories.map(category => <Link key={category} className={active === category ? 'active' : ''} href={`/blog?category=${encodeURIComponent(category)}`}>{category}</Link>)}
        </nav>
        {featured && <Link href={`/blog/${featured.slug}`} className="blog-feature">
          <img src={imageFor(featured)} alt={`${featured.title} – phonics guide`} width="720" height="405" />
          <div><span className="tag">Featured · {featured.category}</span><h2>{featured.title}</h2><p>{featured.excerpt}</p><small>{fmtDate(featured.date)} · {readingTime(featured.content)} min read</small><span className="read-link">Read the guide →</span></div>
        </Link>}
        <div className="blog-heading"><div><span className="eyebrow">Parent resources</span><h2>{active ? `${active} articles` : 'Latest articles'}</h2></div><p>{posts.length} practical guide{posts.length === 1 ? '' : 's'} and activities</p></div>
        <div className="grid blog-grid">
          {rest.map(p => <Link href={`/blog/${p.slug}`} className="post" key={p.id}>
            <img src={imageFor(p)} alt="" width="480" height="270" loading="lazy" />
            <div className="post-b"><span className="tag">{p.category}</span><h2>{p.title}</h2><p>{p.excerpt}</p><small>{fmtDate(p.date)} · {readingTime(p.content)} min read</small><span className="read-link">Read article →</span></div>
          </Link>)}
        </div>
        {!posts.length && <p className="center">No articles yet. Check back soon!</p>}
      </div></section>
    </Shell>
  )
}
