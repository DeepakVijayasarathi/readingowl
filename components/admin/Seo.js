'use client'
import { useEffect, useMemo, useState } from 'react'
import { Card, Pill, Ring, Stat, Empty } from './ui'
import Settings from './Settings'
import { scorePost, scoreMeta, grade } from '@/lib/seoScore'

const TONE = { good: 'green', warn: 'amber', bad: 'red' }

export default function Seo({ settings, posts, programs, staticPages, locations, siteUrl, seoFields, reloadSettings, goto }) {
  const [view, setView] = useState('audit')
  const [sitemapCount, setSitemapCount] = useState(null)
  const [filter, setFilter] = useState('issues')
  useEffect(() => { fetch('/sitemap.xml').then(r => r.text()).then(t => setSitemapCount((t.match(/<loc>/g) || []).length)).catch(() => setSitemapCount(-1)) }, [posts, programs])

  const pages = useMemo(() => {
    const rows = []
    const suffix = ` | ${settings.businessName}`
    const add = (type, name, path, title, description, extra = {}) => rows.push({ type, name, path, title: title ? (type === 'Home' ? title : title + suffix) : '', description: description || '', ...extra })
    add('Home', 'Home page', '/', settings.seoTitle, settings.seoDescription, { goto: 'seo' })
    staticPages.forEach(p => add('Page', p.name, p.path, p.title, p.description))
    programs.filter(p => p.published).forEach(p => add('Program', p.name, `/classes/${p.slug}`, p.seoTitle || p.name, p.seoDescription || p.description, { goto: 'programs' }))
    locations.forEach(l => add('Country', l.name, `/online-phonics-classes/${l.slug}`, l.title, l.description))
    posts.filter(p => p.published).forEach(p => {
      const r = scorePost(p, suffix)
      add('Post', p.title, `/blog/${p.slug}`, p.seoTitle || p.title, p.seoDescription || p.excerpt, { score: r.score, goto: 'posts', noindex: p.noindex, kw: p.focusKeyword })
    })
    const dup = {}
    rows.forEach(r => { const k = r.title.trim().toLowerCase(); if (k) dup[k] = (dup[k] || 0) + 1 })
    rows.forEach(r => {
      r.issues = scoreMeta(r)
      if (dup[r.title.trim().toLowerCase()] > 1) r.issues.push('Duplicate title')
      if (r.type === 'Post') { if (!r.kw) r.issues.push('No focus keyword'); if (r.score < 55) r.issues.push('Low content score'); if (r.noindex) r.issues.push('Hidden (noindex)') }
    })
    return rows
  }, [settings, posts, programs, staticPages, locations])

  const bad = pages.filter(p => p.issues.length)
  const health = pages.length ? Math.round(((pages.length - bad.length) / pages.length) * 100) : 0
  const shown = filter === 'issues' ? bad : pages

  const isLive = /^https:\/\//.test(siteUrl) && !/localhost/.test(siteUrl)
  const tech = [
    [isLive, 'Site URL uses HTTPS on a real domain', `NEXT_PUBLIC_SITE_URL is “${siteUrl}”. Canonicals, sitemap and social links use this, so set it to your live https domain.`],
    [sitemapCount > 0, `Sitemap lists ${sitemapCount > 0 ? sitemapCount : 0} URLs`, 'Open /sitemap.xml and submit it in Google Search Console.'],
    [!!settings.googleVerification, 'Google Search Console verified', 'Add your verification code below so you can submit the sitemap and see rankings.'],
    [!!settings.bingVerification, 'Bing Webmaster Tools verified', 'Bing powers Yahoo, DuckDuckGo and ChatGPT search. Worth adding.'],
    [!!settings.gaId, 'Analytics connected', 'Add a Google Analytics 4 ID to see which pages bring visitors.'],
    [!!settings.ogImage, 'Default social share image set', 'Used when a page has no image of its own. Use 1200×630.'],
    [!!(settings.instagram || settings.facebook || settings.youtube), 'Social profiles linked (schema sameAs)', 'Helps Google connect your brand across the web.'],
    [!!(settings.seoKeywords || '').trim(), 'Site keywords defined', 'Add the phrases you want to rank for.'],
    [posts.filter(p => p.published && !p.focusKeyword).length === 0, 'Every published post has a focus keyword', 'Open each post and set one.'],
  ]
  const techOk = tech.filter(t => t[0]).length

  return (
    <div>
      <div className="chips" role="tablist">
        {[['audit', 'Site audit'], ['settings', 'Search appearance & tools'], ['tech', 'Technical checklist']].map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{l}</button>)}
      </div>

      {view === 'audit' && <>
        <div className="stats">
          <div className="stat"><span>SEO health</span><div className="ringrow"><Ring value={health} /><small>{pages.length - bad.length} of {pages.length} pages clean</small></div></div>
          <Stat label="Pages with issues" value={bad.length} tone={bad.length ? 'hot' : ''} />
          <Stat label="Indexable pages" value={pages.filter(p => !p.noindex).length} sub={sitemapCount > 0 ? `${sitemapCount} in sitemap` : ''} />
          <Stat label="Avg post score" value={(() => { const s = pages.filter(p => p.type === 'Post'); return s.length ? Math.round(s.reduce((a, p) => a + p.score, 0) / s.length) : '—' })()} />
        </div>
        <Card title="Page audit" action={
          <div className="chips tight"><button className={filter === 'issues' ? 'on' : ''} onClick={() => setFilter('issues')}>Issues ({bad.length})</button><button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All pages ({pages.length})</button></div>}>
          {!shown.length ? <Empty>No issues found. Nice work.</Empty> : (
            <div className="tbl-wrap"><table className="tbl">
              <thead><tr><th>Page</th><th>Type</th><th>Title</th><th>Description</th><th>Issues</th></tr></thead>
              <tbody>{shown.map(p => (
                <tr key={p.path}>
                  <td><b>{p.name}</b><small><a href={p.path} target="_blank" rel="noreferrer">{p.path}</a></small></td>
                  <td>{p.type}</td>
                  <td><Pill tone={p.title.length >= 30 && p.title.length <= 60 ? 'green' : 'amber'}>{p.title.length}</Pill></td>
                  <td><Pill tone={p.description.length >= 90 && p.description.length <= 160 ? 'green' : 'amber'}>{p.description.length}</Pill></td>
                  <td>{p.issues.length ? p.issues.map(i => <Pill key={i} tone="red">{i}</Pill>) : <Pill tone="green">OK</Pill>}
                    {p.goto && p.issues.length > 0 && <button className="link-btn" onClick={() => goto(p.goto)}> Fix →</button>}</td>
                </tr>))}</tbody>
            </table></div>
          )}
          <p className="help" style={{ marginTop: 12 }}>Title ideal 30–60 characters (including the “| {settings.businessName}” the site adds to inner pages), description 90–160. Posts also need a focus keyword and a content score of 55+.</p>
        </Card>
      </>}

      {view === 'settings' && <Settings fields={seoFields} title="Search appearance & tools" seo siteUrl={siteUrl} onSaved={reloadSettings} />}

      {view === 'tech' && (
        <Card title={`Technical checklist · ${techOk}/${tech.length} passing`}>
          <ul className="checks big">{tech.map(([ok, label, tip], i) => <li key={i} className={ok ? 'good' : 'warn'}><span aria-hidden>{ok ? '✓' : '!'}</span><div>{label}{!ok && <small>{tip}</small>}</div></li>)}</ul>
          <div className="row" style={{ marginTop: 16, flexWrap: 'wrap' }}>
            <a className="btn small ghost" href="/sitemap.xml" target="_blank" rel="noreferrer">View sitemap.xml</a>
            <a className="btn small ghost" href="/robots.txt" target="_blank" rel="noreferrer">View robots.txt</a>
            <a className="btn small ghost" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console</a>
            <a className="btn small ghost" href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(siteUrl)}`} target="_blank" rel="noreferrer">Rich results test</a>
            <a className="btn small ghost" href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(siteUrl)}`} target="_blank" rel="noreferrer">PageSpeed</a>
          </div>
        </Card>
      )}
    </div>
  )
}
