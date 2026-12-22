'use client'
import { useMemo, useState } from 'react'
import { Bars, Card, Empty, HBars, Pill, Ring, Stat, ago, day } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { scorePost, grade } from '@/lib/seoScore'
import { STATUS_TONE } from './Enquiries'
import { countryName, srcLabel } from './Analytics'
import './Dashboard.css'

const DAY = 864e5
const ONE_DAY = 864e5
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
    if (a.quality?.unknownPct > 30) out.push({ p: 2, tone: 'amber', t: `${a.quality.unknownPct}% of visits have no country`, d: 'Older visits cannot be looked up again because no IP address is stored. The share should fall as new visits arrive.', go: 'analytics', cta: 'View analytics' })
    if (a.visitors >= 30 && a.leads === 0) out.push({ p: 1, tone: 'red', t: 'Visitors but no enquiries', d: `${a.visitors} visitors in 30 days and none enquired. Check the demo form and put a Book a demo button above the fold on top pages.`, go: 'analytics', cta: 'View analytics' })
    const gap = (a.countries || []).filter(c => c.code !== 'ZZ' && c.visitors >= 10 && c.leads === 0)[0]
    if (gap) out.push({ p: 3, tone: 'purple', t: `${gap.visitors} visitors from ${gap.code} and no enquiries`, d: 'Consider a page or message written for that market, with local timings and fees.', go: 'analytics', cta: 'View analytics' })
    if (!a.engines?.length && a.visitors >= 20) out.push({ p: 3, tone: 'blue', t: 'No visits from search engines yet', d: 'Verify the site in Google Search Console and submit the sitemap.', go: 'seo', cta: 'Open SEO center' })
    if (a.notFound?.length) out.push({ p: 2, tone: 'amber', t: `${a.notFound.length} broken URL${a.notFound.length === 1 ? ' was' : 's were'} visited`, d: `Most hit: ${a.notFound[0].k}. Fix or redirect it.`, go: 'analytics', cta: 'See missing pages' })
  } else out.push({ p: 2, tone: 'amber', t: 'No visit data yet', d: 'Analytics fill in as real visitors arrive. If this stays empty after the site is live, tracking is not reaching the server.', go: 'analytics', cta: 'Open analytics' })
  return out.sort((x, y) => x.p - y.p).slice(0, 6)
}

const HOUR = 36e5
const nonNeg = n => Math.max(0, n)

// Period-over-period change. Never invents a percentage when the earlier period had no enquiries.
function change(cur, prev) {
  if (!prev) return cur ? { text: `${cur} new, none in the prior period`, tone: 'up' } : { text: 'no change, none in either period', tone: 'flat' }
  const p = Math.round(((cur - prev) / prev) * 100)
  return { text: `${p > 0 ? '+' : ''}${p}% vs ${prev} before`, tone: p > 0 ? 'up' : p < 0 ? 'down' : 'flat' }
}
const countIn = (rows, from, to) => rows.filter(r => { const t = new Date(r.createdAt).getTime(); return t >= from && t < to }).length

function Kpi({ label, value, sub, delta, hot }) {
  return (
    <div className={`dash-kpi${hot ? ' hot' : ''}`}>
      <span>{label}</span><b>{value}</b>
      {delta && <em className={`dd ${delta.tone}`}>{delta.tone === 'up' ? 'Up' : delta.tone === 'down' ? 'Down' : 'Flat'}: {delta.text}</em>}
      {sub && <small>{sub}</small>}
    </div>
  )
}

// Hand-written SVG area chart. Text lives in HTML so it never stretches; the data is repeated in a hidden table.
function TrendChart({ data, prev, title, id }) {
  const W = 600, H = 170, pad = 6
  const max = Math.max(1, ...data.map(d => d.value), ...(prev || []).map(d => d.value))
  const x = (i, n) => (n < 2 ? W / 2 : pad + (i / (n - 1)) * (W - pad * 2))
  const y = v => H - pad - (v / max) * (H - pad * 2)
  const line = arr => arr.map((d, i) => `${i ? 'L' : 'M'}${x(i, arr.length).toFixed(1)} ${y(d.value).toFixed(1)}`).join(' ')
  const area = `${line(data)} L${x(data.length - 1, data.length).toFixed(1)} ${H - pad} L${x(0, data.length).toFixed(1)} ${H - pad} Z`
  const total = data.reduce((a, d) => a + d.value, 0)
  const peak = data.reduce((a, d) => (d.value > a.value ? d : a), data[0])
  return (
    <figure className="trend">
      <div className="trend-y" aria-hidden="true"><span>{max}</span><span>{Math.round(max / 2)}</span><span>0</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{`Line and area chart. ${total} enquiries in ${data.length} days. Busiest day ${peak.label} with ${peak.value}. Full data is in the table below the chart.`}</desc>
        {[0, 0.5, 1].map(f => <line key={f} x1="0" x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#e7dccd" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
        <path d={area} fill="#c2410c" fillOpacity=".14" />
        {prev && prev.length > 1 && <path d={line(prev)} fill="none" stroke="#5b6478" strokeWidth="1.5" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" />}
        <path d={line(data)} fill="none" stroke="#c2410c" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="trend-x"><span>{data[0].label.slice(5)}</span><span className="trend-key"><i className="k-cur" />This period{prev && prev.length > 1 && <><i className="k-prev" />Previous period</>}</span><span>{data[data.length - 1].label.slice(5)}</span></figcaption>
      <details className="trend-tbl"><summary>View chart data as a table</summary>
        <div className="vh-scroll"><table className="tbl"><caption className="vh">{title}</caption><thead><tr><th scope="col">Date</th><th scope="col">Enquiries</th>{prev && <th scope="col">Same day, previous period</th>}</tr></thead>
          <tbody>{data.map((d, i) => <tr key={d.label}><th scope="row">{d.label}</th><td>{d.value}</td>{prev && <td>{prev[i]?.value ?? 0}</td>}</tr>)}</tbody></table></div>
      </details>
    </figure>
  )
}

function Funnel({ steps, note }) {
  const top = Math.max(1, steps[0].value)
  return (
    <>
      <ol className="funnel">{steps.map((s, i) => {
        const rate = i && steps[i - 1].value ? Math.round((s.value / steps[i - 1].value) * 100) : null
        return <li key={s.label}>
          <div className="fn-h"><span>{s.label}</span><b>{s.value.toLocaleString()}</b></div>
          <div className="fn-bar" aria-hidden="true"><u style={{ width: `${Math.min(100, (s.value / top) * 100)}%` }} /></div>
          <small>{[s.hint, rate !== null && `${rate}% of previous step`].filter(Boolean).join(' · ')}</small>
        </li>
      })}</ol>
      {note && <p className="help">{note}</p>}
    </>
  )
}

function Prop({ data, empty, color }) {
  const total = data.reduce((a, d) => a + d.value, 0)
  if (!data.length) return <Empty>{empty}</Empty>
  const max = Math.max(1, ...data.map(d => d.value))
  return <ul className="hbars dash-prop">{data.map(d => <li key={d.label}><span title={d.label}>{d.label}</span><i><u style={{ width: `${(d.value / max) * 100}%`, background: color }} /></i><b>{d.value} <small>({Math.round((d.value / Math.max(1, total)) * 100)}%)</small></b></li>)}</ul>
}

export default function Dashboard({ leads = [], posts = [], applications = [], settings = {}, analytics, goto, go }) {
  const nav = typeof goto === 'function' ? goto : typeof go === 'function' ? go : null
  const [range, setRange] = useState(30)
  const suffix = ` | ${settings.businessName || ''}`
  const a = analytics?.tracking ? analytics : null

  const d = useMemo(() => {
    // Whole UTC days, matching the Analytics tab, so both screens give the same enquiry totals.
    const now = Date.now(), start = Math.floor(now / DAY) * DAY, end = start + DAY
    const win = n => ({ from: start - (n - 1) * DAY, prev: start - (n - 1) * DAY - n * DAY })
    const w = win(range), w7 = win(7), w30 = win(30)
    const cur = leads.filter(l => new Date(l.createdAt).getTime() >= w.from)
    const bucket = (from, n) => Array.from({ length: n }, (_, i) => ({ label: day(from + i * DAY), value: 0 }))
    const buckets = bucket(w.from, range), prevBuckets = bucket(w.prev, range)
    leads.forEach(l => {
      const t = new Date(l.createdAt).getTime()
      if (t >= w.from && t < end) { const i = Math.floor((t - w.from) / DAY); if (buckets[i]) buckets[i].value++ }
      else if (t >= w.prev && t < w.from) { const i = Math.floor((t - w.prev) / DAY); if (prevBuckets[i]) prevBuckets[i].value++ }
    })
    const by = (rows, f) => Object.entries(rows.reduce((o, l) => { const v = f(l); o[v] = (o[v] || 0) + 1; return o }, {})).map(([label, value]) => ({ label, value })).sort((x, y) => y.value - x.value).slice(0, 6)
    const nowT = now, today = day(now)
    const l30 = leads.filter(l => new Date(l.createdAt).getTime() >= w30.from)
    const st = l => l.status || 'new'
    return {
      cur, buckets, prevBuckets, prevCount: countIn(leads, w.prev, w.from),
      k7: { cur: countIn(leads, w7.from, end), prev: countIn(leads, w7.prev, w7.from) },
      k30: { cur: countIn(leads, w30.from, end), prev: countIn(leads, w30.prev, w30.from) },
      countries: by(cur, l => (String(l.country || '').trim().replace(/\b\w/g, c => c.toUpperCase()) || 'Unknown')),
      leadSources: by(cur, l => (l.src && l.src !== 'unknown' ? srcLabel(l.src) : 'Before tracking')),
      funnel30: { enq: l30.length, contacted: l30.filter(l => ['contacted', 'demo booked', 'enrolled'].includes(st(l))).length, demo: l30.filter(l => ['demo booked', 'enrolled'].includes(st(l))).length, enrolled: l30.filter(l => st(l) === 'enrolled').length },
      stale: leads.filter(l => st(l) === 'new' && nowT - new Date(l.createdAt).getTime() > 24 * HOUR).sort((x, y) => new Date(x.createdAt) - new Date(y.createdAt)),
      due: leads.filter(l => l.followUp && l.followUp <= today && !['enrolled', 'lost'].includes(l.status)).sort((x, y) => String(x.followUp).localeCompare(String(y.followUp))),
      fresh: leads.filter(l => st(l) === 'new').length,
    }
  }, [leads, range])

  const scored = useMemo(() => posts.map(p => ({ ...p, _s: scorePost(p, suffix) })), [posts, suffix])
  const avg = scored.length ? Math.round(scored.reduce((s, p) => s + p._s.score, 0) / scored.length) : 0
  const weakest = [...scored].filter(p => p.published).sort((x, y) => x._s.score - y._s.score).slice(0, 4)
  const todo = useMemo(() => suggestions({ leads, posts, analytics, scored }), [leads, posts, analytics, scored])
  const newApps = applications.filter(x => (x.status || 'new') === 'new')
  const drafts = posts.filter(p => !p.published)
  const tone = { good: 'green', warn: 'amber', bad: 'red' }
  const go_ = (t, label) => nav && <button type="button" className="btn small ghost" onClick={() => nav(t)}>{label}</button>

  // Funnel: real tracked visits and page views from analytics (last 30 days) joined to real enquiries and their statuses.
  const pageVisitors = prefix => (a?.pages || []).filter(p => p.k === prefix || p.k.startsWith(prefix + '/')).reduce((m, p) => Math.max(m, p.visitors), 0)
  const demoPage = a ? pageVisitors('/book-demo') : 0, contactPage = a ? pageVisitors('/contact') : 0
  const f = d.funnel30
  const steps = [
    ...(a ? [{ label: 'Visitors', value: a.visitors, hint: 'unique per day' }, { label: 'Viewed Book a demo or Contact page', value: Math.max(demoPage, contactPage), hint: `demo ${demoPage}, contact ${contactPage}` }] : []),
    { label: 'Enquiries submitted', value: f.enq }, { label: 'Contacted or later', value: f.contacted }, { label: 'Demo booked or later', value: f.demo }, { label: 'Enrolled', value: f.enrolled },
  ]

  const attention = [
    { key: 'stale', n: d.stale.length, tone: 'red', title: 'New enquiries waiting over 24 hours', items: d.stale.slice(0, 4).map(l => `${l.name || 'Unnamed'} (${ago(l.createdAt)})`), to: 'leads', cta: 'Open enquiries' },
    { key: 'due', n: d.due.length, tone: 'red', title: 'Follow-ups due or overdue', items: d.due.slice(0, 4).map(l => `${l.name || 'Unnamed'} (due ${l.followUp})`), to: 'leads', cta: 'See follow-ups' },
    { key: 'apps', n: newApps.length, tone: 'amber', title: 'New job applications', items: newApps.slice(0, 4).map(x => `${x.name || 'Unnamed'}${x.role ? `, ${x.role}` : ''}`), to: 'applications', cta: 'Review applications' },
    { key: 'drafts', n: drafts.length, tone: 'blue', title: 'Draft blog posts', items: drafts.slice(0, 4).map(p => p.title || 'Untitled'), to: 'posts', cta: 'Open blog' },
  ].filter(x => x.n)

  return (
    <div className="dash">
      <div className="adm-bar"><div className="dash-actions">{nav && <>
        <button type="button" className="btn small" onClick={() => nav('leads')}>Enquiries{d.fresh ? ` (${d.fresh} new)` : ''}</button>
        <button type="button" className="btn small ghost" onClick={() => nav('posts')}>Write a blog post</button>
        <button type="button" className="btn small ghost" onClick={() => nav('applications')}>Applications{newApps.length ? ` (${newApps.length} new)` : ''}</button>
        <button type="button" className="btn small ghost" onClick={() => nav('analytics')}>Analytics</button>
        <button type="button" className="btn small ghost" onClick={() => nav('seo')}>SEO center</button></>}</div>
        <div className="seg" role="group" aria-label="Date range">{[7, 30, 90].map(r => <button key={r} type="button" aria-pressed={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r} days</button>)}</div></div>

      <div className="dash-kpis">
        <Kpi label="Enquiries, last 7 days" value={d.k7.cur} delta={change(d.k7.cur, d.k7.prev)} />
        <Kpi label="Enquiries, last 30 days" value={d.k30.cur} delta={change(d.k30.cur, d.k30.prev)} />
        <Kpi label="New, not contacted" value={d.fresh} hot={!!d.fresh} sub={d.fresh ? `${d.stale.length} waiting over 24 hours` : 'all caught up'} />
        <Kpi label="Follow-ups due" value={d.due.length} hot={!!d.due.length} sub="today or overdue" />
        <Kpi label="New job applications" value={newApps.length} sub={`${applications.length} in total`} />
        <Kpi label="Visitors, last 30 days" value={a ? a.visitors.toLocaleString() : 'No data'} delta={a && a.prev ? change(a.visitors, a.prev.visitors) : null} sub={a ? `${a.pageViews.toLocaleString()} page views` : 'appears when visits are tracked'} />
      </div>

      <Card title="Needs attention" action={<small className="muted">Live from enquiries, applications and posts</small>}>
        {attention.length ? <ul className="attn">{attention.map(x => <li key={x.key} className={x.tone}>
          <div><b>{x.n} {x.title.toLowerCase()}</b><p>{x.items.join(', ')}{x.n > x.items.length ? `, and ${x.n - x.items.length} more` : ''}</p></div>{go_(x.to, x.cta)}</li>)}</ul> : <Empty>Nothing needs attention right now.</Empty>}
      </Card>

      <div className="cols">
        <Card title={`Enquiries over time (${range} days)`} className="wide" action={<small className="muted">{d.cur.length} this period, {d.prevCount} in the period before</small>}>
          {d.cur.length || d.prevCount ? <TrendChart data={d.buckets} prev={d.prevBuckets} id={`tr${range}`} title={`Enquiries per day over the last ${range} days`} /> : <Empty>No enquiries in the last {range * 2} days.</Empty>}
        </Card>
        <Card title="Conversion funnel" action={<small className="muted">Last 30 days</small>}>
          <Funnel steps={steps} note={a ? 'Visits come from first-party analytics. A visitor who viewed both pages is counted once, using the larger of the two.' : 'No visit data yet, so the funnel starts at submitted enquiries.'} />
        </Card>
      </div>

      <div className="cols three">
        <Card title="Top countries" action={<small className="muted">Enquiries, {range} days</small>}><Prop data={d.countries} color="var(--t)" empty="No enquiries in this period." /></Card>
        <Card title="Top sources" action={<small className="muted">Enquiries, {range} days</small>}><Prop data={d.leadSources} color="var(--c-pu)" empty="No enquiries in this period." /></Card>
        <Card title="Top visitor sources" action={<small className="muted">Visitors, 30 days</small>}>{a && a.sources.length ? <Prop data={a.sources.slice(0, 6).map(s => ({ label: srcLabel(s.k), value: s.v }))} color="var(--c-bl)" /> : <Empty>No visit data yet.</Empty>}</Card>
      </div>
      {a && a.countries.some(c => c.code !== 'ZZ') && <Card title="Top visitor countries" action={<small className="muted">Visitors and enquiries, 30 days</small>}>
        <Prop data={a.countries.filter(c => c.code !== 'ZZ').slice(0, 6).map(c => ({ label: `${countryName(c.code)} (${c.leads} enq.)`, value: c.visitors }))} color="var(--t)" />
      </Card>}

      <Card title="Suggested next steps" action={<small className="muted">Worked out from your live data</small>}>
        {todo.length ? <ul className="todo">{todo.map(x => <li key={x.t} className={x.tone}><div><b>{x.t}</b><p>{x.d}</p></div>{go_(x.go, x.cta)}</li>)}</ul> : <Empty>Nothing needs attention. You are all caught up.</Empty>}
      </Card>

      <div className="cols three">
        <Card title="Recent enquiries" action={nav && <button type="button" className="link-btn" onClick={() => nav('leads')}>View all</button>}>
          {!leads.length ? <Empty>None yet.</Empty> : <ul className="mini">{leads.slice(0, 5).map(l => (
            <li key={l.id}><div><b>{l.name}</b><small>{[l.country, l.childAge && `child ${l.childAge}`].filter(Boolean).join(' · ') || l.phone}</small></div><div className="r"><Pill tone={STATUS_TONE[l.status || 'new']}>{l.status || 'new'}</Pill><small>{ago(l.createdAt)}</small></div></li>))}</ul>}
        </Card>
        <Card title="Pipeline, all enquiries"><HBars data={LEAD_STATUSES.map(s => ({ label: s, value: leads.filter(l => (l.status || 'new') === s).length }))} /></Card>
        <Card title="Blog SEO" action={nav && <button type="button" className="link-btn" onClick={() => nav('posts')}>Blog</button>}>
          {posts.length ? <><div className="ringrow"><Ring value={avg} /><small>Average score across {posts.length} posts ({grade(avg) === 'good' ? 'healthy' : 'room to improve'})</small></div>
          {weakest.length > 0 && <><h5>Weakest published posts</h5><ul className="mini">{weakest.map(p => <li key={p.id}><div><b>{p.title}</b></div><Pill tone={tone[grade(p._s.score)]}>{p._s.score}</Pill></li>)}</ul></>}</> : <Empty>No posts yet.</Empty>}
        </Card>
      </div>
    </div>
  )
}
