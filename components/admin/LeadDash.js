'use client'
import { useState } from 'react'
import Icon from '../Icon'
import Brand from './Brand'
import { srcLabel } from './Analytics'
import { ago, day, Bars, Card, Empty, Pill } from './ui'
import { scoreOf, TIER_TONE } from './Enquiries'

const STAGE = { contacted: 1, 'demo booked': 2, enrolled: 3 }
const RANGES = [[7, '7 days'], [30, '30 days'], [90, '90 days']]
const share = (n, total) => (total ? Math.round((n / total) * 100) : 0)

export default function LeadDash({ leads, queue, status, goto, onOpen }) {
  const [days, setDays] = useState(30)
  const today = day(new Date())
  const dates = Array.from({ length: days }, (_, i) => day(Date.now() - (days - 1 - i) * 864e5))
  const cur = leads.filter(l => day(l.createdAt) >= dates[0]).map(scoreOf)
  const open = leads.filter(l => !['enrolled', 'lost'].includes(l.status)).map(scoreOf)
  const overdue = open.filter(l => l.followUp && l.followUp < today).length
  const enrolled = cur.filter(l => l.status === 'enrolled').length

  const kpis = [
    ['queue', 'clock', 'To contact today', queue.length, 'due now or not yet contacted', 'violet'],
    ['queue', 'target', 'Hot and open', open.filter(l => l.tier === 'hot').length, 'score 70 or more', 'pink'],
    ['followups', 'mail', 'Overdue', overdue, overdue ? 'follow-up date has passed' : 'nothing is late', 'amber'],
    ['leads', 'inbox', 'New leads', cur.length, `in the last ${days} days`, 'blue'],
    ['pipeline', 'check', 'Enrolled', `${share(enrolled, cur.length)}%`, `${enrolled} of ${cur.length} new leads`, 'green'],
  ]
  // A lead further along has also passed the earlier stages.
  const funnel = [['Leads', cur.length], ...[['Contacted', 1], ['Demo booked', 2], ['Enrolled', 3]].map(([k, n]) => [k, cur.filter(l => (STAGE[l.status] || 0) >= n).length])]
  const sources = Object.entries(cur.reduce((m, l) => {
    const s = (m[l.src || 'direct'] ||= { n: 0, hot: 0, won: 0 })
    s.n++; if (l.tier === 'hot') s.hot++; if (l.status === 'enrolled') s.won++
    return m
  }, {})).sort((a, b) => b[1].n - a[1].n)
  const tiers = ['hot', 'warm', 'cold'].map(t => [t, cur.filter(l => l.tier === t).length])
  const links = [['meta', 'Meta Lead Ads'], ['google', 'Google Sheets'], ['ai', 'AI replies'], ['alerts', 'Instant alerts']]

  return (
    <div className="ldb">
      <div className="ld-bar">
        <p>Who needs you now, and how leads are turning into students.</p>
        <div role="group" aria-label="Period">{RANGES.map(([n, label]) => <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)}>{label}</button>)}</div>
      </div>

      <div className="ld-kpis">{kpis.map(([to, icon, label, value, sub, tone]) => (
        <button key={label} type="button" onClick={() => goto(to)}>
          <span className={`ld-ico ${tone}`}><Icon name={icon} size={19} /></span>
          <small>{label}</small><b>{value}</b><em>{sub}</em>
        </button>
      ))}</div>

      <div className="ld-two wide">
        <Card title="New leads per day"><Bars data={dates.map(d => ({ label: d, value: cur.filter(l => day(l.createdAt) === d).length }))} color="#7c3aed" /></Card>
        <Card title="Conversion">
          <ul className="ld-funnel">{funnel.map(([k, n]) => <li key={k}><div><span>{k}</span><b>{n}<small>{share(n, cur.length)}%</small></b></div><i><u style={{ width: `${share(n, cur.length)}%` }} /></i></li>)}</ul>
        </Card>
      </div>

      <div className="ld-two">
        <Card title="Call these parents next" action={<button className="link-btn" onClick={() => goto('queue')}>Open queue →</button>}>
          {!queue.length ? <Empty>You are all caught up.</Empty> : <ul className="ld-next">{queue.slice(0, 5).map(l => (
            <li key={l.id}><button type="button" onClick={() => onOpen(l.id)}>
              <span><b>{l.name}</b><small>{[l.childAge && `Age ${l.childAge}`, l.country, ago(l.createdAt)].filter(Boolean).join(' · ')}</small></span>
              <Pill tone={TIER_TONE[l.tier]}>{l.score} {l.tier}</Pill>
            </button></li>
          ))}</ul>}
        </Card>
        <Card title="Where leads come from">
          {!sources.length ? <Empty>No leads in this period.</Empty> : <table className="ld-src">
            <thead><tr><th>Source</th><th>Leads</th><th>Hot</th><th>Enrolled</th></tr></thead>
            <tbody>{sources.map(([k, s]) => <tr key={k}><td><Brand name={k} size={16} />{srcLabel(k)}</td><td>{s.n}</td><td>{s.hot}</td><td>{s.won}</td></tr>)}</tbody>
          </table>}
          <h5 className="ld-sub">Lead quality</h5>
          <div className="ld-mix">{tiers.map(([t, n]) => <div key={t} className={t}><b>{n}</b><small>{t} · {share(n, cur.length)}%</small></div>)}</div>
        </Card>
      </div>

      <div className="ld-links">
        <b>Connections</b>
        {links.map(([k, name]) => {
          // Demo mode shows every link as connected, matching the Integrations page.
          const up = status?.[k] || status?.demo
          return <span key={k} className={up ? 'up' : ''}><i />{name}<small>{!status ? '…' : up ? 'connected' : 'not set up'}</small></span>
        })}
        <button type="button" className="link-btn" onClick={() => goto('integrations')}>Manage →</button>
      </div>
    </div>
  )
}
