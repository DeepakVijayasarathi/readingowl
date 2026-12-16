import Link from 'next/link'
import { list } from '@/lib/db'
import { fmtDate, SITE_URL } from '@/lib/format'
import { JsonLd, breadcrumbLd, readingTime } from '@/lib/seo'
import Shell from '@/components/Shell'

import { PAGE_META } from '@/lib/pageMeta'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: PAGE_META['/blog'].title,
  description: PAGE_META['/blog'].description,
  alternates: { canonical: '/blog' },
}

const imageFor = p => p?.coverImage || ({ Activities: '/images/blog/phonics-games-at-home-realistic.webp', 'Parent Guide': '/images/reading-growth-story-realistic.webp', 'Spelling Patterns': '/images/why-phonics-realistic.webp' }[p?.category] || '/images/blog/what-is-phonics-realistic.webp')

const TOPICS = [
  { title: 'Start with phonics', text: 'Understand the method and know when your child is ready.', links: [['What is phonics?', 'what-is-phonics'], ['Is my child ready?', 'signs-child-ready-for-phonics'], ['Teach a 4-year-old to read', 'teach-4-year-old-to-read']] },
  { title: 'Build reading skills', text: 'Practical help with blending, tricky words and spelling patterns.', links: [['How to blend sounds', 'how-to-blend-sounds-into-words'], ['Digraphs and blends', 'digraphs-and-blends-for-kids'], ['Teach tricky words', 'tricky-words-how-to-teach']] },
  { title: 'Get the right support', text: 'Choose the next step when reading is difficult or classes are needed.', links: [['Help a struggling reader', 'help-child-who-struggles-to-read'], ['Choose online classes', 'how-to-choose-online-phonics-classes'], ['One-to-one or small group?', 'one-to-one-online-phonics-classes']] },
]

export default async function Blog({ searchParams }) {
  searchParams = await searchParams
  const allPosts = await list('posts', { publishedOnly: true })
  const categories = [...new Set(allPosts.map(p => p.category).filter(Boolean))].sort()
  const active = categories.includes(searchParams?.category) ? searchParams.category : ''
  const posts = active ? allPosts.filter(p => p.category === active) : allPosts
  const [featured, ...rest] = posts
  const collectionLd = { '@context': 'https://schema.org', '@type': ['Blog', 'CollectionPage'], '@id': `${SITE_URL}/blog#blog`, name: active ? `${active} Articles` : 'Phonics & Reading Blog', description: metadata.description, url: `${SITE_URL}/blog`, isPartOf: { '@id': `${SITE_URL}/#website` }, publisher: { '@id': `${SITE_URL}/#org` }, inLanguage: 'en', mainEntity: { '@type': 'ItemList', numberOfItems: posts.length, itemListElement: posts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/blog/${p.slug}`, name: p.title })) } }
  return (
    <Shell>
      <JsonLd data={[breadcrumbLd([['Home', '/'], ['Blog', '/blog']]), collectionLd]} />
      <div className="page-hero">
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › Blog</nav>
        <h1>Phonics &amp; Reading Blog</h1>
        <p>Clear, practical guidance to help your child read with confidence.</p>
      </div>
      <section className="sec"><div className="wrap">
        {!active && <section className="topic-hub" aria-labelledby="topic-title"><span className="eyebrow">Explore by goal</span><h2 id="topic-title">Parent phonics guides, organised by topic</h2><div className="grid">{TOPICS.map(topic => <div className="card" key={topic.title}><h3>{topic.title}</h3><p>{topic.text}</p><ul>{topic.links.map(([label, slug]) => <li key={slug}><Link href={`/blog/${slug}`}>{label} <span aria-hidden="true">→</span></Link></li>)}</ul></div>)}</div></section>}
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
