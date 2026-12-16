'use client'
import { useEffect, useMemo, useState } from 'react'
import Icon from '../Icon'
import { api, fmt, Bars, Card, Empty, Pill, Ring, ago, day } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { scorePost, grade } from '@/lib/seoScore'
import { STATUS_TONE } from './Enquiries'
import Brand from './Brand'
import { srcLabel } from './Analytics'

const DAY = 864e5
const ONE_DAY = 864e5
const RANGES = [[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days']]
const pct = (n, of) => (of ? `${Math.round((n / of) * 1000) / 10}%` : '—')

function Kpi({ label, value, sub, icon, tone, series, onClick }) {
  const top = Math.max(1, ...(series || [0]))
  const points = series?.length > 1 ? series.map((v, i) => `${(i / (series.length - 1)) * 100},${28 - (v / top) * 26}`).join(' ') : ''
  return (
    <button type="button" className={`kpi ${tone}`} onClick={onClick}>
      <i><Icon name={icon} size={20} /></i>
      <span>{label}</span><b>{value}</b><small>{sub}</small>
      {points && <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} /></svg>}
    </button>
  )
}
function Tile({ label, value, sub, icon, warm, delta }) {
  return (
    <div className="ktile">
      <i className={warm ? 'warm' : ''}><Icon name={icon} size={20} /></i>
      <span>{label}</span><b>{value}</b>
      <small>{delta !== undefined && delta !== null && <em className={delta < 0 ? 'down' : 'up'}>{delta < 0 ? '↘' : '↗'} {Math.abs(delta)}%</em>}{sub}</small>
    </div>
  )
}
function Health({ actions = {}, saved }) {
  const failed = actions.form_fail || 0
  const [title, text] = failed ? ['Submission failures detected', `${failed} form ${failed === 1 ? 'request has' : 'requests have'} failed. Check the server logs.`]
    : actions.form_seen ? ['Forms are working', 'No failed submissions in this period.'] : ['Waiting for data', 'Counts appear once visitors see an enquiry form.']
  return (
    <section className={`health ${failed ? 'bad' : ''}`}>
      <i className="health-ico"><Icon name={failed ? 'help' : 'shield'} size={20} /></i>
      <div><h3>Tracking health · {title}</h3><p>{text}</p></div>
      <dl>{[['Form seen', actions.form_seen], ['Form starts', actions.form_start], ['Attempts', actions.form_attempt], ['Failures', failed], ['Saved enquiries', saved], ['WhatsApp opens', actions.whatsapp_click]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || 0}</dd></div>)}</dl>
    </section>
  )
}
// Turns the live data into a short, prioritised to-do list. Every item is computed, nothing is invented.
function suggestions({ leads, posts, analytics: a, scored }) {
  const out = [], now = Date.now()
  const fresh = leads.filter(l => (l.status || 'new') === 'new')
  if (fresh.length) {
    const oldest = Math.max(...fresh.map(l => Math.floor((now - new Date(l.createdAt)) / ONE_DAY)))
    out.push({ p: 1, tone: 'red', t: `Reply to ${fresh.length} new ${fresh.length === 1 ? 'enquiry' : 'enquiries'}`, d: oldest >= 1 ? `The oldest has waited ${oldest} day${oldest === 1 ? '' : 's'}. Parents usually choose the first teacher who replies.` : 'Replying within the hour gives the best chance of a booked demo.', go: 'leads', cta: 'Open enquiries' })
  }
  const today = new Date().toISOString().slice(0, 10)
  const due = leads.filter(l => l.followUp && l.followUp <= today && !['enrolled', 'lost'].includes(l.status))
  if (due.length) out.push({ p: 1, tone: 'red', t: `${due.length} follow-up${due.length === 1 ? ' is' : 's are'} due`, d: 'Scheduled follow-ups are today or overdue.', go: 'leads', cta: 'See follow-ups' })
  const stale = leads.filter(l => ['contacted', 'demo booked'].includes(l.status) && !l.followUp)
  if (stale.length) out.push({ p: 2, tone: 'amber', t: `${stale.length} open ${stale.length === 1 ? 'enquiry has' : 'enquiries have'} no follow-up date`, d: 'Set a date so none of them go quiet.', go: 'leads', cta: 'Add dates' })
  const drafts = posts.filter(p => !p.published)
  if (drafts.length) out.push({ p: 3, tone: 'blue', t: `Publish ${drafts.length} draft post${drafts.length === 1 ? '' : 's'}`, d: 'Finished articles bring in search visitors; drafts bring in none.', go: 'posts', cta: 'Open blog' })
  const pub = posts.filter(p => p.published)
  const latest = Math.max(0, ...pub.map(p => new Date(p.date || p.createdAt || 0).getTime()))
  if (pub.length && latest && now - latest > 45 * ONE_DAY) out.push({ p: 3, tone: 'blue', t: 'No new blog post in over 6 weeks', d: 'Fresh content helps rankings. One helpful post a month is a good rhythm.', go: 'posts', cta: 'Write a post' })
  const weak = scored.filter(p => p.published && p._s.score < 60)
  if (weak.length) out.push({ p: 3, tone: 'amber', t: `${weak.length} published post${weak.length === 1 ? ' scores' : 's score'} under 60 for SEO`, d: `Start with "${weak.sort((x, y) => x._s.score - y._s.score)[0].title}".`, go: 'posts', cta: 'Improve posts' })
  if (a?.tracking) {
    if (a.quality?.unknownPct > 30) out.push({ p: 2, tone: 'amber', t: `${a.quality.unknownPct}% of visits have no country`, d: 'Ask your host to pass a country header (Cloudflare cf-ipcountry) so the market numbers are reliable.', go: 'analytics', cta: 'View analytics' })
    if (a.visitors >= 30 && a.leads === 0) out.push({ p: 1, tone: 'red', t: 'Visitors but no enquiries', d: `${a.visitors} visitors in 30 days and none enquired. Check the demo form and put a Book a demo button above the fold on top pages.`, go: 'analytics', cta: 'View analytics' })
    const gap = (a.countries || []).filter(c => c.code !== 'ZZ' && c.visitors >= 10 && c.leads === 0)[0]
    if (gap) out.push({ p: 3, tone: 'purple', t: `${gap.visitors} visitors from ${gap.code} and no enquiries`, d: 'Consider a page or message written for that market, with local timings and fees.', go: 'analytics', cta: 'View analytics' })
    if (!a.engines?.length && a.visitors >= 20) out.push({ p: 3, tone: 'blue', t: 'No visits from search engines yet', d: 'Verify the site in Google Search Console and submit the sitemap.', go: 'seo', cta: 'Open SEO center' })
    if (a.notFound?.length) out.push({ p: 2, tone: 'amber', t: `${a.notFound.length} broken URL${a.notFound.length === 1 ? ' was' : 's were'} visited`, d: `Most hit: ${a.notFound[0].k}. Fix or redirect it.`, go: 'analytics', cta: 'See missing pages' })
  } else out.push({ p: 2, tone: 'amber', t: 'No visit data yet', d: 'Analytics fill in as real visitors arrive. If this stays empty after the site is live, tracking is not reaching the server.', go: 'analytics', cta: 'Open analytics' })
  return out.sort((x, y) => x.p - y.p).slice(0, 6)
}

export default function Dashboard({ leads, posts, settings, analytics, goto }) {
  const [range, setRange] = useState(30)
  const suffix = ` | ${settings.businessName}`
  const [stats, setStats] = useState(range === analytics?.days ? analytics : null)
  useEffect(() => {
    let live = true
    setStats(null)
    api(`/api/admin/analytics?days=${range}`).then(x => live && setStats(x)).catch(() => {})
    return () => { live = false }
  }, [range, analytics])
  const [brief, setBrief] = useState('')
  const [briefing, setBriefing] = useState(false)
  async function getBrief() {
    setBriefing(true)
    try { setBrief((await api('/api/admin/ai', 'POST', { task: 'brief' })).text) } catch (e) { setBrief(e.message) }
    setBriefing(false)
  }
  const d = useMemo(() => {
    // Whole UTC days, matching the Analytics tab, so both screens give the same enquiry totals.
    const now = Date.now(), from = Math.floor(now / DAY) * DAY - (range - 1) * DAY, prev = from - range * DAY
    const cur = leads.filter(l => new Date(l.createdAt) >= from)
    const before = leads.filter(l => { const t = new Date(l.createdAt); return t >= prev && t < from })
    const buckets = Array.from({ length: range }, (_, i) => { const t = new Date(now - (range - 1 - i) * DAY); return { label: day(t), value: 0 } })
    cur.forEach(l => { const b = buckets.find(x => x.label === day(l.createdAt)); if (b) b.value++ })
    const by = k => Object.entries(cur.reduce((a, l) => { const v = String(l[k] || 'Unknown').trim().replace(/\b\w/g, c => c.toUpperCase()) || 'Unknown'; a[v] = (a[v] || 0) + 1; return a }, {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6)
    const delta = before.length ? Math.round(((cur.length - before.length) / before.length) * 100) : null
    const today = day(new Date())
    return { cur, delta, buckets, countries: by('country'), ages: by('childAge'), due: leads.filter(l => l.followUp && l.followUp <= today && !['enrolled', 'lost'].includes(l.status)).length,
      funnel: LEAD_STATUSES.map((s, i) => ({ label: s, color: ['#f97316', '#3b82f6', '#8b5cf6', '#10b981', '#94a3b8'][i], value: leads.filter(l => (l.status || 'new') === s).length })) }
  }, [leads, range])

  const scored = useMemo(() => posts.map(p => ({ ...p, _s: scorePost(p, suffix) })), [posts, suffix])
  const avg = scored.length ? Math.round(scored.reduce((a, p) => a + p._s.score, 0) / scored.length) : 0
  const weakest = [...scored].filter(p => p.published).sort((a, b) => a._s.score - b._s.score).slice(0, 4)
  const todo = useMemo(() => suggestions({ leads, posts, analytics, scored }), [leads, posts, analytics, scored])
  const fresh = leads.filter(l => (l.status || 'new') === 'new').length
  const tone = { good: 'green', warn: 'amber', bad: 'red' }
  const sub = d.delta === null ? 'no prior period' : `${d.delta >= 0 ? '+' : ''}${d.delta}% vs prior`
  const enrolled = d.cur.filter(l => l.status === 'enrolled').length
  const v = stats?.visitors, num = x => (stats ? x.toLocaleString() : '…')
  const viewsDelta = stats?.prev?.pageViews ? Math.round(((stats.pageViews - stats.prev.pageViews) / stats.prev.pageViews) * 100) : null

  const hour = new Date().getHours()
  const stage = k => d.cur.filter(l => (l.status || 'new') === k).length
  // Each step counts everyone who got at least that far.
  const funnel = [['Enquiries', d.cur.length], ['Contacted', stage('contacted') + stage('demo booked') + enrolled], ['Demo booked', stage('demo booked') + enrolled], ['Enrolled', enrolled]]
  const sources = Object.entries(d.cur.reduce((a, l) => { const k = l.src || 'direct'; (a[k] ||= { n: 0, won: 0 }).n++; if (l.status === 'enrolled') a[k].won++; return a }, {})).sort((a, b) => b[1].n - a[1].n).slice(0, 5)

  return (
    <div className="dash">
      <header className="dash-hello">
        <div><h2>{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'} 👋</h2><p>{fresh ? `${fresh} parents are waiting for a reply and ${d.due} follow-ups are due.` : `You are up to date. ${d.due} follow-ups are due.`}</p></div>
        <div className="row">
          <button type="button" className="btn small" onClick={() => goto('queue')}>Open today’s queue</button>
          <button type="button" className="btn small ghost" disabled={briefing} onClick={getBrief}>{briefing ? 'Thinking…' : '✦ AI briefing'}</button>
        </div>
        {brief && <p className="ai-out">{brief}</p>}
      </header>
      <div className="range">
        <p>{fmt(Date.now() - (range - 1) * DAY)} – {fmt(Date.now())}</p>
        <div className="seg" role="group" aria-label="Date range">{RANGES.map(([n, l]) => <button key={n} className={range === n ? 'on' : ''} onClick={() => setRange(n)}>{l}</button>)}</div>
      </div>
      <div className="dash-kpis">
        <Kpi tone="violet" icon="users" label="Unique visitors" value={num(v || 0)} sub="people reached" series={stats?.series?.map(x => x.value)} onClick={() => goto('analytics')} />
        <Kpi tone="pink" icon="inbox" label="Demo requests" value={d.cur.length} sub={sub} series={d.buckets.map(x => x.value)} onClick={() => goto('leads')} />
        <Kpi tone="orange" icon="target" label="Visitor to demo" value={stats ? pct(d.cur.length, v) : '…'} sub="acquisition conversion" onClick={() => goto('ads')} />
        <Kpi tone="green" icon="check" label="Demo to enrolled" value={pct(enrolled, d.cur.length)} sub={`${enrolled} enrolled`} onClick={() => goto('pipeline')} />
      </div>
      <div className="cols">
        <Card title="Enquiries over time">{d.cur.length ? <Bars data={d.buckets} /> : <Empty>No enquiries in the last {range} days.</Empty>}</Card>
        <Card title="Conversion funnel">
          <ol className="funnel">{funnel.map(([label, value], i) => <li key={label} className={`f${i}`}><div><span>{label}</span><b>{value}</b></div><i style={{ width: `${d.cur.length ? Math.max(6, (value / d.cur.length) * 100) : 6}%` }} /><small>{i ? `${pct(value, d.cur.length)} of enquiries` : 'all in this period'}</small></li>)}</ol>
        </Card>
      </div>
      <div className="cols">
        <Card title="Suggested next steps" action={<small className="muted">From your live data</small>}>
          {todo.length ? <ul className="todo">{todo.slice(0, 4).map(x => <li key={x.t} className={x.tone}><div><b>{x.t}</b><p>{x.d}</p></div><button type="button" className="btn small ghost" onClick={() => goto(x.go)}>{x.cta}</button></li>)}</ul> : <Empty>Nothing needs attention. You are all caught up.</Empty>}
        </Card>
        <Card title="Top channels" action={<button className="link-btn" onClick={() => goto('ads')}>Ads strategy →</button>}>
          {!sources.length ? <Empty>No enquiries yet.</Empty> : <ul className="chan">{sources.map(([k, c]) => <li key={k}><i><Brand name={k} size={20} /></i><div><b>{srcLabel(k)}</b><small>{pct(c.won, c.n)} enrolled</small></div><strong>{c.n}</strong></li>)}</ul>}
        </Card>
      </div>
      <h2 className="sec-h">How visitors interact</h2>
      <div className="ktiles">
        <Tile label="Page views" icon="globe" value={num(stats?.pageViews || 0)} delta={viewsDelta} sub={viewsDelta === null ? 'pages opened' : 'vs prev. period'} />
        <Tile label="Demo button clicks" icon="target" warm value={num(stats?.actions?.demo_click || 0)} sub="interest in a demo" />
        <Tile label="Pages / visitor" icon="trend" value={stats ? (v ? (stats.pageViews / v).toFixed(1) : '0') : '…'} sub="content depth" />
        <Tile label="WhatsApp click rate" icon="message" warm value={stats ? pct(stats.actions?.whatsapp_click || 0, v) : '…'} sub="clicks per visitor" />
      </div>
      <Health actions={stats?.actions} saved={d.cur.length} />
      <div className="cols three dx-row">
        <Card title="Recent enquiries" action={<button className="link-btn" onClick={() => goto('leads')}>View all →</button>}>
          {!leads.length ? <Empty>None yet.</Empty> : <ul className="dx-list">{leads.slice(0, 5).map(l => (
            <li key={l.id}>
              <span className="dx-av">{String(l.name || '?').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span>
              <div className="dx-main"><b>{l.name}</b><small>{[l.country, l.childAge && `Age ${l.childAge}`, ago(l.createdAt)].filter(Boolean).join(' · ')}</small></div>
              <Pill tone={STATUS_TONE[l.status || 'new']}>{l.status || 'new'}</Pill>
            </li>))}</ul>}
        </Card>
        <Card title="Where enquiries come from">
          {!d.countries.length ? <Empty>None yet.</Empty> : <ul className="dx-geo">{d.countries.map(c => {
            const share = Math.round((c.value / d.countries.reduce((n, x) => n + x.value, 0)) * 100)
            return <li key={c.label}><div><span>{c.label}</span><b>{c.value}<small>{share}%</small></b></div><i><u style={{ width: `${share}%` }} /></i></li>
          })}</ul>}
        </Card>
        <Card title="Blog SEO" action={<button className="link-btn" onClick={() => goto('posts')}>Blog →</button>}>
          <div className="dx-score">
            <Ring value={avg} size={76} />
            <div><b>Average score</b><small>{posts.length} posts · {posts.filter(p => !p.published).length} drafts</small></div>
          </div>
          {weakest.length > 0 && <><h5 className="dx-sub">Improve these first</h5><ul className="dx-list dx-posts">{weakest.slice(0, 3).map(p => (
            <li key={p.id}><div className="dx-main"><b title={p.title}>{p.title}</b></div><Pill tone={tone[grade(p._s.score)]}>{p._s.score}</Pill></li>))}</ul></>}
        </Card>
      </div>
    </div>
  )
}
