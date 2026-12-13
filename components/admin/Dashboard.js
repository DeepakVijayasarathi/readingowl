'use client'
import { useMemo, useState } from 'react'
import { Bars, Card, Empty, HBars, Pill, Ring, Stat, ago, day } from './ui'
import { LEAD_STATUSES } from '@/lib/schema'
import { scorePost, grade } from '@/lib/seoScore'
import { STATUS_TONE } from './Enquiries'

const DAY = 864e5
export default function Dashboard({ leads, posts, settings, goto }) {
  const [range, setRange] = useState(30)
  const suffix = ` | ${settings.businessName}`
  const d = useMemo(() => {
    const now = Date.now(), from = now - range * DAY, prev = from - range * DAY
    const cur = leads.filter(l => new Date(l.createdAt) >= from)
    const before = leads.filter(l => { const t = new Date(l.createdAt); return t >= prev && t < from })
    const buckets = Array.from({ length: range }, (_, i) => { const t = new Date(now - (range - 1 - i) * DAY); return { label: day(t), value: 0 } })
    cur.forEach(l => { const b = buckets.find(x => x.label === day(l.createdAt)); if (b) b.value++ })
    const by = k => Object.entries(cur.reduce((a, l) => { const v = l[k] || 'Unknown'; a[v] = (a[v] || 0) + 1; return a }, {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6)
    const delta = before.length ? Math.round(((cur.length - before.length) / before.length) * 100) : null
    const today = day(new Date())
    return { cur, delta, buckets, countries: by('country'), ages: by('childAge'), due: leads.filter(l => l.followUp && l.followUp <= today && !['enrolled', 'lost'].includes(l.status)).length,
      funnel: LEAD_STATUSES.map(s => ({ label: s, value: leads.filter(l => (l.status || 'new') === s).length })) }
  }, [leads, range])

  const scored = useMemo(() => posts.map(p => ({ ...p, _s: scorePost(p, suffix) })), [posts, suffix])
  const avg = scored.length ? Math.round(scored.reduce((a, p) => a + p._s.score, 0) / scored.length) : 0
  const weakest = [...scored].filter(p => p.published).sort((a, b) => a._s.score - b._s.score).slice(0, 4)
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
