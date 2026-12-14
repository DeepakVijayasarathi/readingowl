'use client'
import { useEffect, useMemo, useState } from 'react'
import { Card, Pill, Ring, Stat, Empty, HBars, ago } from './ui'
import { countryName } from './Analytics'
import { KEYWORDS, coverage, draftFor } from '@/lib/keywords'
import Settings from './Settings'
import { scorePost, scoreMeta, grade } from '@/lib/seoScore'

const TONE = { good: 'green', warn: 'amber', bad: 'red' }

export default function Seo({ analytics, settings, posts, programs, staticPages, locations, siteUrl, seoFields, reloadSettings, goto, startDraft }) {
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
        {[['audit', 'Site audit'], ['traffic', 'Search traffic'], ['keywords', 'Keyword ideas'], ['settings', 'Search appearance & tools'], ['tech', 'Technical checklist']].map(([k, l]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => setView(k)}>{l}</button>)}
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

      {view === 'keywords' && <Keywords posts={posts} startDraft={startDraft} />}

      {view === 'traffic' && <Traffic a={analytics} posts={posts} suffix={` | ${settings.businessName}`} goto={goto} />}

      {view === 'settings' && <Settings fields={seoFields} title="Search appearance & tools" seo siteUrl={siteUrl} onSaved={reloadSettings} />}

      {view === 'tech' && (
        <Card title={`Technical checklist · ${techOk}/${tech.length} passing`}>
          <ul className="ck-list big">{tech.map(([ok, label, tip], i) => <li key={i} className={ok ? 'good' : 'warn'}><span aria-hidden>{ok ? '✓' : '!'}</span><div>{label}{!ok && <small>{tip}</small>}</div></li>)}</ul>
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

function Traffic({ a, posts, suffix, goto }) {
  if (!a) return <Empty>Analytics is unavailable right now.</Empty>
  const entr = a.sources.reduce((x, s) => x + s.v, 0)
  const org = a.sources.find(s => s.k === 'organic')?.v || 0
  const pv = Object.fromEntries(a.pages.map(p => [p.k, p]))
  const scored = posts.filter(p => p.published).map(p => ({ p, views: pv[`/blog/${p.slug}`]?.views || 0, score: scorePost(p, suffix).score })).sort((x, y) => y.views - x.views)
  const opps = scored.filter(x => x.score < 70).slice(0, 8)
  const scoreOf = path => { const m = /^\/blog\/(.+)$/.exec(path); const x = m && scored.find(y => y.p.slug === m[1]); return x ? x.score : null }
  return (
    <div>
      <div className="stats">
        <Stat label="Organic search visitors" value={org} sub="last 30 days" tone={org ? '' : 'hot'} />
        <Stat label="Share of arrivals" value={entr ? Math.round((org / entr) * 100) + '%' : '0%'} sub="from Google, Bing & others" />
        <Stat label="Top search engine" value={a.engines[0]?.k || '—'} sub={a.engines[0] ? `${a.engines[0].v} visitors` : 'none yet'} />
        <Stat label="Broken-link hits (404)" value={a.notFound.reduce((x, n) => x + n.v, 0)} tone={a.notFound.length ? 'hot' : ''} sub={`${a.notFound.length} missing pages`} />
      </div>
      <div className="cols">
        <Card title="Search engines sending visitors">
          {a.engines.length ? <HBars data={a.engines.map(e => ({ label: e.k, value: e.v }))} /> : <Empty>No search visitors recorded yet. New pages usually take weeks to rank. Submit the sitemap in Google Search Console to speed this up.</Empty>}
        </Card>
        <Card title="Organic visitors by country"><HBars data={a.organicCountries.map(c => ({ label: countryName(c.k), value: c.v }))} color="var(--t)" /></Card>
      </div>
      <Card title="Top organic landing pages">
        {a.organicLanding.length ? <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Page</th><th>Search visitors</th><th>SEO score</th></tr></thead>
          <tbody>{a.organicLanding.map(l => <tr key={l.k}><td><a href={l.k} target="_blank" rel="noreferrer">{l.k}</a></td><td>{l.v}</td><td>{scoreOf(l.k) === null ? '—' : <Pill tone={scoreOf(l.k) >= 80 ? 'green' : scoreOf(l.k) >= 55 ? 'amber' : 'red'}>{scoreOf(l.k)}</Pill>}</td></tr>)}</tbody></table></div> : <Empty>Nothing yet.</Empty>}
      </Card>
      <Card title="Content opportunities" action={<button className="link-btn" onClick={() => goto('posts')}>Open blog →</button>}>
        <p className="help">Posts with an SEO score under 70, most-viewed first. Improving these gives the best return.</p>
        {opps.length ? <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Post</th><th>Views (30d)</th><th>SEO score</th><th>Biggest problems</th></tr></thead>
          <tbody>{opps.map(({ p, views, score }) => { const r = scorePost(p, suffix); const miss = r.checks.filter(c => c.level === 'bad').slice(0, 2).map(c => c.label); return (
            <tr key={p.id}><td><b>{p.title}</b><small>/blog/{p.slug}</small></td><td>{views}</td><td><Pill tone={TONE[grade(score)]}>{score}</Pill></td><td>{miss.map(m => <Pill key={m} tone="red">{m}</Pill>)}</td></tr>) })}</tbody></table></div> : <Empty>All published posts score 70 or higher.</Empty>}
      </Card>
      <Card title="Broken links people hit (404)">
        {a.notFound.length ? <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Missing page</th><th>Hits</th><th>Last seen</th></tr></thead>
          <tbody>{a.notFound.map(n => <tr key={n.k}><td>{n.k}</td><td>{n.v}</td><td>{ago(n.last)}</td></tr>)}</tbody></table></div> : <Empty>No broken-link visits recorded. 404 hits appear here so you can fix or redirect them.</Empty>}
      </Card>
    </div>
  )
}

function Keywords({ posts, startDraft }) {
  const [filter, setFilter] = useState('gap')
  const rows = useMemo(() => KEYWORDS.map(k => ({ ...k, cov: coverage(k, posts) })), [posts])
  const gaps = rows.filter(r => r.cov.state === 'gap').length
  const shown = filter === 'gap' ? rows.filter(r => r.cov.state === 'gap') : rows
  const groups = [...new Set(shown.map(r => r.g))]
  return (
    <div>
      <div className="stats">
        <Stat label="Keyword ideas" value={KEYWORDS.length} sub="long-tail phrases" />
        <Stat label="Already covered" value={KEYWORDS.length - gaps} sub="by a post or country page" />
        <Stat label="Not covered yet" value={gaps} tone={gaps ? 'hot' : ''} sub="your biggest chances" />
      </div>
      <Card title="Easy-to-rank keyword ideas" action={<div className="chips tight"><button className={filter === 'gap' ? 'on' : ''} onClick={() => setFilter('gap')}>Not covered ({gaps})</button><button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All ({KEYWORDS.length})</button></div>}>
        <p className="help">Long, specific phrases are far easier to rank for than “phonics”. One page per keyword. These are ideas, not search volumes: after a few weeks, check which ones show impressions in Google Search Console. “Start draft” opens a new post with the keyword set and an outline to fill in.</p>
        {!shown.length ? <Empty>Every idea is covered. Add your own focus keywords to new posts.</Empty> : groups.map(g => (
          <div key={g}>
            <h5>{g}</h5>
            <ul className="mini">{shown.filter(r => r.g === g).map(r => (
              <li key={r.kw}>
                <div><b>{r.kw}</b><small>{r.cov.state === 'gap' ? r.note : <>Covered by <a href={r.cov.where} target="_blank" rel="noreferrer">{r.cov.title || r.cov.where}</a></>}</small></div>
                <div className="r">{r.cov.state === 'gap' ? (r.g === 'By country' ? <Pill tone="amber">needs a page</Pill> : <button className="btn small" onClick={() => startDraft(draftFor(r))}>Start draft</button>) : <Pill tone="green">{r.cov.state === 'page' ? 'page' : 'covered'}</Pill>}</div>
              </li>))}</ul>
          </div>))}
      </Card>
    </div>
  )
}
