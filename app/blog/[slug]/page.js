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
import { relatedPosts } from '@/lib/related'

export const dynamic = 'force-dynamic'

const imageFor = p => p?.coverImage || ({ Activities: '/images/blog/phonics-games-at-home-realistic.webp', 'Parent Guide': '/images/reading-growth-story-realistic.webp', 'Spelling Patterns': '/images/why-phonics-realistic.webp' }[p?.category] || '/images/blog/what-is-phonics-realistic.webp')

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
          <div className="prose"><Content text={articleText} /></div>
          <div className="proof-note"><Icon name="shield" size={24} /><div><b>Our guidance comes from real teaching</b><p>See our <Link href="/#reviews">parent reviews</Link>, <Link href="/app-and-games#owl-phonics">live-class experience</Link> and <Link href="/classes">structured learning levels</Link>.</p></div></div>
          <div className="author-box"><img src={s.authorImage || '/images/teacher-portrait-v2.webp'} alt={s.authorName || s.businessName} width="72" height="72" /><div><span>Written and reviewed by</span><h3>{s.authorName || s.businessName}</h3><b className="author-role">{s.authorRole}</b>{s.authorQualifications && <p className="author-quals">{s.authorQualifications}</p>}<p>{s.authorBio}</p><Link href="/about">About our teaching approach →</Link> · <Link href="/classes">Explore our classes →</Link></div></div>
          <div className="share">Share:
            <a href={`https://wa.me/?text=${encodeURIComponent(p.title + ' ' + url)}`} target="_blank" rel="noreferrer">WhatsApp</a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">Facebook</a>
            <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}`} target="_blank" rel="noreferrer">X</a>
          </div>
          <div className="callout">
            <h3>Want help with your child&apos;s reading?</h3>
            <p>Message us and we&apos;ll tell you about our online phonics classes. New to the terms? See our <Link href="/phonics-glossary">phonics glossary</Link>.</p>
            <a className="btn" href="/book-demo"><Icon name="calendar" size={19} /> Book a demo</a> <a className="btn wa" href={waLink(s, `Hi Reading Owl! I read "${p.title}" and would like to know more about your classes.`)} target="_blank" rel="noreferrer"><Icon name="message" size={19} /> {s.ctaText}</a>
          </div>
          <div id="enquire" style={{ marginTop: 28 }}>
            <h3 style={{ marginBottom: 6 }}>Get a free callback</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 14 }}>Leave your details and we will message you about a demo class for your child.</p>
            <EnquiryForm waBase={`https://wa.me/${s.whatsapp}`} cta={s.ctaText} intent={`blog:${p.slug}`} />
          </div>
        </article>
        <aside className="side">
          {toc.length > 1 && <nav className="toc" aria-label="Table of contents"><h4>In this article</h4>{toc.map(t => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}</nav>}
          <div className="sidecta"><h4>Free tips on Instagram</h4><p>Reels and reading ideas for parents.</p><a className="btn small" href={s.instagram} target="_blank" rel="noreferrer">Follow us</a></div>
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
