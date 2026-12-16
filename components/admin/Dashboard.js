'use client'
import { useMemo, useState } from 'react'
import { Bars, Card, Empty, HBars, Pill, Ring, Stat, ago, day } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { scorePost, grade } from '@/lib/seoScore'
import { STATUS_TONE } from './Enquiries'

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

export default function Dashboard({ leads, posts, settings, analytics, goto }) {
  const [range, setRange] = useState(30)
  const suffix = ` | ${settings.businessName}`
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
      funnel: LEAD_STATUSES.map(s => ({ label: s, value: leads.filter(l => (l.status || 'new') === s).length })) }
  }, [leads, range])

  const scored = useMemo(() => posts.map(p => ({ ...p, _s: scorePost(p, suffix) })), [posts, suffix])
  const avg = scored.length ? Math.round(scored.reduce((a, p) => a + p._s.score, 0) / scored.length) : 0
  const weakest = [...scored].filter(p => p.published).sort((a, b) => a._s.score - b._s.score).slice(0, 4)
  const todo = useMemo(() => suggestions({ leads, posts, analytics, scored }), [leads, posts, analytics, scored])
  const fresh = leads.filter(l => (l.status || 'new') === 'new').length
  const tone = { good: 'green', warn: 'amber', bad: 'red' }
  const sub = d.delta === null ? 'no prior period' : `${d.delta >= 0 ? '+' : ''}${d.delta}% vs prior ${range}d`

  return (
    <div>
      <div className="adm-bar"><div /><div className="seg" role="group" aria-label="Date range">{[7, 30, 90].map(r => <button key={r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>{r} days</button>)}</div></div>
      <div className="stats">
        <Stat label="Enquiries" value={d.cur.length} sub={sub} />
        <Stat label="New · not contacted" value={fresh} tone={fresh ? 'hot' : ''} sub={fresh ? 'reply to these first' : 'all caught up'} />
        <Stat label="Follow-ups due" value={d.due} tone={d.due ? 'hot' : ''} sub="today or overdue" />
        <Stat label="Published posts" value={posts.filter(p => p.published).length} sub={`${posts.filter(p => !p.published).length} drafts`} />
      </div>
      <Card title="Suggested next steps" action={<small className="muted">Worked out from your live data</small>}>
        {todo.length ? <ul className="todo">{todo.map(x => <li key={x.t} className={x.tone}><div><b>{x.t}</b><p>{x.d}</p></div><button type="button" className="btn small ghost" onClick={() => goto(x.go)}>{x.cta}</button></li>)}</ul> : <Empty>Nothing needs attention. You are all caught up.</Empty>}
      </Card>
      <div className="cols">
        <Card title="Enquiries over time" className="wide">
          {d.cur.length ? <><Bars data={d.buckets} /><div className="axis"><span>{d.buckets[0].label.slice(5)}</span><span>{d.buckets[d.buckets.length - 1].label.slice(5)}</span></div></> : <Empty>No enquiries in the last {range} days.</Empty>}
        </Card>
        <Card title="Pipeline"><HBars data={d.funnel} /></Card>
      </div>
      <div className="cols three">
        <Card title="Recent enquiries" action={<button className="link-btn" onClick={() => goto('leads')}>View all →</button>}>
          {!leads.length ? <Empty>None yet.</Empty> : <ul className="mini">{leads.slice(0, 5).map(l => (
            <li key={l.id}><div><b>{l.name}</b><small>{[l.country, l.childAge && `child ${l.childAge}`].filter(Boolean).join(' · ') || l.phone}</small></div><div className="r"><Pill tone={STATUS_TONE[l.status || 'new']}>{l.status || 'new'}</Pill><small>{ago(l.createdAt)}</small></div></li>))}</ul>}
        </Card>
        <Card title="Where enquiries come from"><HBars data={d.countries} color="var(--t)" /></Card>
        <Card title="Blog SEO" action={<button className="link-btn" onClick={() => goto('posts')}>Blog →</button>}>
          <div className="ringrow"><Ring value={avg} /><small>Average score across {posts.length} posts ({grade(avg) === 'good' ? 'healthy' : 'room to improve'})</small></div>
          {weakest.length > 0 && <><h5>Weakest published posts</h5><ul className="mini">{weakest.map(p => <li key={p.id}><div><b>{p.title}</b></div><Pill tone={tone[grade(p._s.score)]}>{p._s.score}</Pill></li>)}</ul></>}
        </Card>
      </div>
    </div>
  )
}
