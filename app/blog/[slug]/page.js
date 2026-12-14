import Link from 'next/link'
import Icon from '@/components/Icon'
import { notFound } from 'next/navigation'
import { getSettings, getPostBySlug, list } from '@/lib/db'
import { waLink, demoLink, fmtDate, SITE_URL } from '@/lib/format'
import { Content, headings } from '@/lib/content'
import { JsonLd, breadcrumbLd, readingTime } from '@/lib/seo'
import Shell from '@/components/Shell'
import EnquiryForm from '@/components/EnquiryForm'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }) {
  const p = await getPostBySlug(params.slug)
  if (!p) return {}
  const desc = p.seoDescription || p.excerpt
  return {
    title: p.seoTitle || p.title, description: desc,
    alternates: { canonical: p.canonical || `/blog/${p.slug}` },
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
    ...(p.focusKeyword ? { keywords: p.focusKeyword } : {}),
    openGraph: { type: 'article', title: p.seoTitle || p.title, description: desc, url: `/blog/${p.slug}`, publishedTime: p.date, ...(p.updatedAt ? { modifiedTime: p.updatedAt } : {}), ...(p.coverImage ? { images: [p.coverImage.replace(/\.webp$/, '.png')] } : {}) },
  }
}

export default async function Post({ params }) {
  const [s, p, all] = await Promise.all([getSettings(), getPostBySlug(params.slug), list('posts', { publishedOnly: true })])
  if (!p) notFound()
  const more = all.filter(x => x.id !== p.id).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3)
  const toc = headings(p.content)
  const url = `${SITE_URL}/blog/${p.slug}`
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.seoDescription || p.excerpt,
    datePublished: p.date, dateModified: (p.updatedAt || p.date || '').slice(0, 10), ...(p.focusKeyword ? { keywords: p.focusKeyword } : {}), articleSection: p.category, image: p.coverImage ? SITE_URL + p.coverImage.replace(/\.webp$/, '.png') : `${SITE_URL}/opengraph-image`, mainEntityOfPage: url,
    wordCount: p.content.split(/\s+/).length,
    author: { '@type': 'Organization', name: s.businessName },
    publisher: { '@type': 'Organization', name: s.businessName, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo/reading-owl-orange.png` } },
  }
  return (
    <Shell>
      <JsonLd data={[ld, breadcrumbLd([['Home', '/'], ['Blog', '/blog'], [p.title, `/blog/${p.slug}`]])]} />
      <div className="page-hero" style={{ paddingBottom: 10 }}>
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/blog">Blog</Link> › {p.category}</nav>
        <h1>{p.title}</h1>
        <p className="meta" style={{ justifyContent: 'center', margin: '14px auto 0' }}><span><Icon name="calendar" size={16} /> {fmtDate(p.date)}</span><span><Icon name="clock" size={16} /> {readingTime(p.content)} min read</span><span className="tag">{p.category}</span></p>
      </div>
      <div className="article-wrap">
        <article>
          {p.coverImage && <img className="cover" src={p.coverImage} alt={p.title} />}
          <div className="prose"><Content text={p.content} /></div>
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
            <EnquiryForm waBase={`https://wa.me/${s.whatsapp}`} cta={s.ctaText} />
          </div>
        </article>
        <aside className="side">
          {toc.length > 1 && <nav className="toc" aria-label="Table of contents"><h4>In this article</h4>{toc.map(t => <a key={t.id} href={`#${t.id}`}>{t.title}</a>)}</nav>}
          <div className="sidecta"><h4>Free tips on Instagram</h4><p>Reels and reading ideas for parents.</p><a className="btn small" href={s.instagram} target="_blank" rel="noreferrer">Follow us</a></div>
        </aside>
      </div>
      {more.length > 0 && (
        <section className="sec alt"><div className="wrap"><h2 className="t">More to read</h2><div className="grid" style={{ marginTop: 30 }}>
          {more.map(m => <Link href={`/blog/${m.slug}`} className="post" key={m.id}><div className="post-b"><span className="tag">{m.category}</span><h3>{m.title}</h3><p>{m.excerpt}</p><small>{fmtDate(m.date)}</small></div></Link>)}
        </div></div></section>
      )}
    </Shell>
  )
}
