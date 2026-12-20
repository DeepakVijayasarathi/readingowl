import Link from 'next/link'
import Icon from '@/components/Icon'
import { notFound } from 'next/navigation'
import { getSettings, getPostBySlug, list } from '@/lib/db'
import { waLink, demoLink, fmtDate, SITE_URL } from '@/lib/format'
import { Content, headings, articleFaqs } from '@/lib/content'
import { JsonLd, breadcrumbLd, readingTime, faqLd } from '@/lib/seo'
import Shell from '@/components/Shell'
import EnquiryForm from '@/components/EnquiryForm'
import ReadingProgress from '@/components/ReadingProgress'
import LevelQuiz from '@/components/LevelQuiz'
import { relatedPosts } from '@/lib/related'

export const dynamic = 'force-dynamic'

const imageFor = p => p?.coverImage || ({ Activities: '/images/blog/phonics-games-at-home-realistic.webp', 'Parent Guide': '/images/reading-growth-story-realistic.webp', 'Spelling Patterns': '/images/why-phonics-realistic.webp' }[p?.category] || '/images/blog/what-is-phonics-realistic.webp')

const leadCopy = p => ({
  Activities: ['Turn this activity into a learning plan', 'A teacher can check your child\'s current skills and suggest the right next step.'],
  'Spelling Patterns': ['Not sure which spelling pattern comes next?', 'Start at the pattern your child is ready for instead of adding more rules at random.'],
  'Parent Guide': ['Get a clear starting-level recommendation', 'Tell us what your child can do now and we will suggest a suitable place to begin.'],
}[p.category] || ['Find the next step for your child', 'A live demo helps identify a suitable starting point without guessing from age alone.'])

export async function generateMetadata({ params }) {
  params = await params
  const p = await getPostBySlug(params.slug)
  if (!p) return {}
  const desc = p.seoDescription || p.excerpt
  return {
    title: p.seoTitle || p.title, description: desc,
    alternates: { canonical: p.canonical || `/blog/${p.slug}` },
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
    ...(p.focusKeyword ? { keywords: p.focusKeyword } : {}),
    openGraph: { type: 'article', title: p.seoTitle || p.title, description: desc, url: `/blog/${p.slug}`, siteName: 'The Reading Owl', locale: 'en_GB', publishedTime: p.date, ...(p.updatedAt ? { modifiedTime: p.updatedAt } : {}), authors: ['The Reading Owl'], section: p.category, tags: [p.focusKeyword, p.category].filter(Boolean), images: [{ url: imageFor(p).replace(/\.webp$/, '.png'), alt: p.title }] },
    twitter: { card: 'summary_large_image', title: p.seoTitle || p.title, description: desc, images: [imageFor(p).replace(/\.webp$/, '.png')] },
  }
}

export default async function Post({ params }) {
  params = await params
  const [s, p, all] = await Promise.all([getSettings(), getPostBySlug(params.slug), list('posts', { publishedOnly: true })])
  if (!p) notFound()
  const more = relatedPosts(p, all)
  const articleText = [p.content, p.contentAppendix].filter(Boolean).join('\n\n')
  const toc = headings(articleText)
  const faqs = articleFaqs(articleText)
  const url = `${SITE_URL}/blog/${p.slug}`
  const cover = imageFor(p)
  const [leadTitle, leadText] = leadCopy(p)
  const wa = waLink(s, `Hi Reading Owl! I read "${p.title}". I would like help choosing the right starting level for my child.`)
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.seoDescription || p.excerpt,
    '@id': `${url}#article`, datePublished: p.date, dateModified: (p.updatedAt || p.date || '').slice(0, 10), ...(p.focusKeyword ? { keywords: p.focusKeyword } : {}), articleSection: p.category, image: { '@type': 'ImageObject', url: SITE_URL + cover.replace(/\.webp$/, '.png'), caption: p.title }, mainEntityOfPage: { '@type': 'WebPage', '@id': url }, inLanguage: 'en',
    wordCount: articleText.split(/\s+/).length,
    author: { '@type': 'Person', name: s.authorName || s.businessName, jobTitle: s.authorRole || 'Phonics educator', url: `${SITE_URL}/about`, ...(s.authorImage ? { image: SITE_URL + s.authorImage } : {}), ...(s.authorQualifications ? { description: s.authorQualifications } : {}) },
    publisher: { '@type': 'EducationalOrganization', '@id': `${SITE_URL}/#org`, name: s.businessName, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo/reading-owl-orange.png` } },
    isPartOf: { '@type': 'Blog', '@id': `${SITE_URL}/blog#blog`, name: 'Phonics & Reading Blog' },
  }
  return (
    <Shell>
      <ReadingProgress />
      <JsonLd data={[ld, faqLd(faqs), breadcrumbLd([['Home', '/'], ['Blog', '/blog'], [p.title, `/blog/${p.slug}`]])]} />
      <div className="page-hero" style={{ paddingBottom: 10 }}>
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/blog">Blog</Link> › {p.category}</nav>
        <h1>{p.title}</h1>
        <p className="meta" style={{ justifyContent: 'center', margin: '14px auto 0' }}><span><Icon name="calendar" size={16} /> {fmtDate(p.date)}</span><span><Icon name="clock" size={16} /> {readingTime(articleText)} min read</span><span className="tag">{p.category}</span></p>
      </div>
      <div className="article-wrap">
        <article>
          <img className="cover" src={cover} alt={`${p.title} – The Reading Owl`} width="720" height="405" />
          <p className="article-deck">{p.excerpt}</p>
          <section className="article-lead-cta" aria-labelledby="article-lead-title">
            <div><span className="eyebrow">Free starting-level check</span><h2 id="article-lead-title">{leadTitle}</h2><p>{leadText}</p>
              <ul><li>Live one-to-one or small-group options</li><li>No payment needed for the demo</li><li>Recommendation based on current skills</li></ul>
            </div>
            <div className="article-lead-actions"><Link className="btn" href="/book-demo"><Icon name="calendar" size={18} /> Book a free demo</Link><a className="btn wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={18} /> Ask on WhatsApp</a><small>We only use your details to reply.</small></div>
          </section>
          <div className="prose"><Content text={articleText} /></div>
          <section className="article-level-check" aria-labelledby="blog-level-check">
            <span className="eyebrow">One-minute check</span><h2 id="blog-level-check">Find your child&apos;s likely starting level</h2>
            <p>Choose the description that fits best. This is a starting-point guide, not a diagnosis; the teacher confirms placement during a live demo.</p>
            <LevelQuiz waBase={`https://wa.me/${s.whatsapp}`} source={`blog:${p.slug}`} />
          </section>
          <div className="proof-note"><Icon name="shield" size={24} /><div><b>Our guidance comes from real teaching</b><p>See our <Link href="/#reviews">parent reviews</Link>, <Link href="/app-and-games#owl-phonics">live-class experience</Link> and <Link href="/classes">structured learning levels</Link>.</p></div></div>
          <div className="author-box"><img src={s.authorImage || '/images/teacher-portrait-v2.webp'} alt={s.authorName || s.businessName} width="72" height="72" /><div><span>Written and reviewed by</span><h3>{s.authorName || s.businessName}</h3><b className="author-role">{s.authorRole}</b>{s.authorQualifications && <p className="author-quals">{s.authorQualifications}</p>}<p>{s.authorBio}</p><Link href="/about">About our teaching approach →</Link> · <Link href="/classes">Explore our classes →</Link></div></div>
          <div className="share">Share:
            <a href={`https://wa.me/?text=${encodeURIComponent(p.title + ' ' + url)}`} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">Facebook</a>
            <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}`} target="_blank" rel="noreferrer">X</a>
          </div>
          <div id="enquire" className="article-enquire">
            <span className="eyebrow">Personal recommendation</span><h2>Where should your child begin?</h2>
            <p>Share your contact details and your child&apos;s age. We will reply about a suitable demo and starting level—no payment needed.</p>
            <EnquiryForm waBase={`https://wa.me/${s.whatsapp}`} cta={s.ctaText} intent={`blog:${p.slug}`} />
          </div>
        </article>
        <aside className="side">
          {toc.length > 1 && <nav className="toc" aria-label="Table of contents"><h4>In this article</h4>{toc.map(t => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}</nav>}
          <div className="sidecta side-convert"><span className="eyebrow">Free demo</span><h4>{leadTitle}</h4><p>{leadText}</p><Link className="btn small" href="/book-demo"><Icon name="calendar" size={17} /> Book a demo</Link><a className="btn small wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={17} /> WhatsApp us</a><small>No payment needed.</small></div>
          <div className="sidecta"><h4>Free tips on Instagram</h4><p>Reels and reading ideas for parents.</p><a className="btn small ghost" href={s.instagram} target="_blank" rel="noreferrer">Follow us</a></div>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="sec alt"><div className="wrap"><h2 className="t">More to read</h2><div className="grid" style={{ marginTop: 30 }}>
          {more.map(m => <Link href={`/blog/${m.slug}`} className="post" key={m.id}><img src={imageFor(m)} alt="" width="480" height="270" loading="lazy" /><div className="post-b"><span className="tag">{m.category}</span><h3>{m.title}</h3><p>{m.excerpt}</p><small>{fmtDate(m.date)} · {readingTime(m.content)} min read</small><span className="read-link">Read article →</span></div></Link>)}
        </div></div></section>
      )}
    </Shell>
  )
}
