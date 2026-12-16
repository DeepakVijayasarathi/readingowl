'use client'
import { useEffect, useState } from 'react'
import Icon from '../Icon'
import Brand from './Brand'
import { api, Card, Empty } from './ui'
import { srcLabel } from './Analytics'
import { scoreOf } from './Enquiries'

const PAID = ['meta', 'google_ads']
const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0)
const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN')
const HEADINGS = /^(budget split|meta ads|google ads|4[- ]week test plan|what to measure)\b\s*:?\s*$/i

// Splits the plain-text plan at its section headings. Text before the first heading is kept as an introduction.
function sections(text) {
  const out = [{ title: '', body: [] }]
  for (const line of text.split('\n')) {
    const m = HEADINGS.exec(line.trim())
    if (m) out.push({ title: m[1], body: [line.trim().slice(m[0].length)] })
    else out.at(-1).body.push(line)
  }
  return out.map(s => ({ title: s.title, body: s.body.join('\n').trim() })).filter(s => s.body)
}

export default function Ads({ leads }) {
  const [spend, setSpend] = useState({})
  const [plan, setPlan] = useState('')
  const [failed, setFailed] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => { try { setSpend(JSON.parse(localStorage.getItem('ro_ad_spend')) || {}) } catch {} }, [])
  const save = (k, v) => setSpend(s => { const n = { ...s, [k]: v }; try { localStorage.setItem('ro_ad_spend', JSON.stringify(n)) } catch {} return n })

  const since = Date.now() - 30 * 864e5
  const recent = leads.filter(l => new Date(l.createdAt) >= since).map(scoreOf)
  const channels = [...new Set([...PAID, ...recent.map(l => l.src || 'direct')])].map(k => {
    const all = recent.filter(l => (l.src || 'direct') === k)
    const hot = all.filter(l => l.tier === 'hot').length, enrolled = all.filter(l => l.status === 'enrolled').length
    return { k, leads: all.length, hot, enrolled, hotPct: pct(hot, all.length), winPct: pct(enrolled, all.length), money: Number(spend[k]) || 0 }
  }).sort((a, b) => b.leads - a.leads)

  const ranked = channels.filter(c => c.leads >= 5).sort((a, b) => b.winPct - a.winPct || b.hotPct - a.hotPct)
  const best = ranked[0], worst = ranked.length > 1 ? ranked[ranked.length - 1] : null
  const waiting = recent.filter(l => l.tier === 'hot' && (l.status || 'new') === 'new').length
  const paid = channels.filter(c => PAID.includes(c.k))
  const other = channels.filter(c => !PAID.includes(c.k))
  const budget = paid.reduce((a, c) => a + c.money, 0)
  // Cost figures only count channels that have a spend entered, so a blank box does not make results look cheap.
  const funded = paid.filter(c => c.money)
  const bought = k => funded.reduce((a, c) => a + c[k], 0)

  const kpis = [
    ['Ad enquiries', paid.reduce((a, c) => a + c.leads, 0), `of ${recent.length} in total`, 'inbox', 'violet'],
    ['Spend entered', budget ? rupees(budget) : '—', budget ? 'this month' : 'add it below', 'target', 'blue'],
    ['Cost per enquiry', bought('leads') ? rupees(budget / bought('leads')) : '—', 'spend ÷ ad enquiries', 'message', 'pink'],
    ['Cost per enrolment', bought('enrolled') ? rupees(budget / bought('enrolled')) : '—', 'spend ÷ enrolled', 'check', 'green'],
  ]
  const actions = [
    waiting > 0 && ['warn', 'Do first', `Call ${waiting} hot ${waiting === 1 ? 'lead' : 'leads'} before raising ad spend`, 'They have not been contacted yet. More ads will not help until these are followed up.'],
    best && ['good', 'Grow', `${srcLabel(best.k)} enrols best at ${best.winPct}%`, 'Protect this channel first. Raise its budget in small steps and watch whether the enrolment rate holds.'],
    worst && worst !== best && ['fix', 'Fix', `${srcLabel(worst.k)} enrols at ${worst.winPct}%`, worst.hotPct < 50 ? 'Many of these leads are not a good fit. Tighten the audience and state the child age range in the ad.' : 'The leads are good but few enrol. Check how fast they are contacted and what the demo class offers.'],
  ].filter(Boolean)

  async function ask() {
    setBusy(true); setFailed(''); setCopied(false)
    try { setPlan((await api('/api/admin/ai', 'POST', { task: 'ads', budget })).text) } catch (e) { setFailed(e.message) }
    setBusy(false)
  }
  const copy = () => navigator.clipboard.writeText(plan).then(() => setCopied(true)).catch(() => setFailed('Could not copy. Select the text and copy it.'))

  const bar = (label, value, share) => <li><div><span>{label}</span><b>{value}</b></div><i><u style={{ width: `${share}%` }} /></i></li>
  const most = Math.max(1, ...channels.map(c => c.leads))

  return (
    <div className="ad">
      <p className="ad-note">Based on enquiries from the last 30 days.</p>

      <div className="ad-kpis">{kpis.map(([label, value, sub, icon, tone]) => (
        <div key={label}><span className={`ad-ico ${tone}`}><Icon name={icon} size={19} /></span><small>{label}</small><b>{value}</b><em>{sub}</em></div>
      ))}</div>

      <h2 className="ad-h">What to do now</h2>
      {!actions.length ? <Empty>Suggestions appear once a channel has at least 5 enquiries.</Empty> : (
        <ol className="ad-actions">{actions.map(([tone, tag, title, text], i) => (
          <li key={tag} className={tone}><header><i>{i + 1}</i><span>{tag}</span></header><h3>{title}</h3><p>{text}</p></li>
        ))}</ol>
      )}

      <h2 className="ad-h">Paid channels</h2>
      <div className="ad-two">{paid.map(c => (
        <section key={c.k} className="ad-channel">
          <header><span><Brand name={c.k} size={24} /></span><b>{srcLabel(c.k)}</b>{best?.k === c.k && <em>Enrols best</em>}</header>
          <ul>
            {bar('Enquiries', c.leads, pct(c.leads, most))}
            {bar('Hot leads', `${c.hot} · ${c.hotPct}%`, c.hotPct)}
            {bar('Enrolled', `${c.enrolled} · ${c.winPct}%`, c.winPct)}
          </ul>
          <label>Spend this month (₹)<input type="number" min="0" placeholder="0" value={spend[c.k] || ''} onChange={e => save(c.k, e.target.value)} /></label>
          <dl>
            <div><dt>Per enquiry</dt><dd>{c.money && c.leads ? rupees(c.money / c.leads) : '—'}</dd></div>
            <div><dt>Per enrolment</dt><dd>{c.money && c.enrolled ? rupees(c.money / c.enrolled) : '—'}</dd></div>
          </dl>
        </section>
      ))}</div>

      {other.length > 0 && <Card title="Other channels">
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Channel</th><th>Enquiries</th><th>Hot</th><th>Enrolled</th></tr></thead>
          <tbody>{other.map(c => <tr key={c.k}><td><b><Brand name={c.k} /> {srcLabel(c.k)}</b></td><td>{c.leads}</td><td>{c.hotPct}%</td><td>{c.winPct}%</td></tr>)}</tbody>
        </table></div>
      </Card>}

      <section className="ad-plan">
        <header>
          <span><Icon name="sparkles" size={22} /></span>
          <div><h2>AI ad plan</h2><p>Four weeks of Meta and Google ads: audiences, ad text and keywords. Only totals are sent to the AI.</p></div>
          {plan && <button type="button" className="ad-ghost" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>}
          <button type="button" className="ad-go" disabled={busy} onClick={ask}>{busy ? 'Planning…' : plan ? 'New plan' : 'Create ad plan'}</button>
        </header>
        {failed && <p className="err" role="alert">{failed}</p>}
        {plan && <div className="ad-parts" aria-live="polite">{sections(plan).map((s, i) => <article key={i}>{s.title && <h3>{s.title}</h3>}<p>{s.body}</p></article>)}</div>}
      </section>
    </div>
  )
}
