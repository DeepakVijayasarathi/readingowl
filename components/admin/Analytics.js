'use client'
import { useEffect, useMemo, useState } from 'react'
import world from '@/lib/worldall.json'
import Icon from '../Icon'
import Brand from './Brand'
import { api, Bars, Card, Empty, HBars, Pill } from './ui'

const dn = typeof Intl !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null
export const countryName = c => (c === 'ZZ' || !c ? 'Unknown' : (() => { try { return dn.of(c) } catch { return c } })())
const SERVICE = ['IN', 'SG', 'AU', 'AE', 'US', 'GB']
const SHADES = ['#ddd6fe', '#c4b5fd', '#a78bfa', '#7c3aed', '#5b21b6']
const SRC = { organic: 'Organic search', direct: 'Direct', social: 'Social', referral: 'Referral sites', campaign: 'Campaigns', google_ads: 'Google Ads', whatsapp: 'WhatsApp' }
export const srcLabel = k => (k === 'meta' ? 'Meta ads' : SRC[k] || k)

export const delta = (a, b) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}% vs prior` : 'no prior period')
const pct = (n, total) => total ? `${Math.round((n / total) * 100)}%` : '0%'
const csvCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`

export function WorldChoropleth({ countries, selected, onPick }) {
  const by = useMemo(() => Object.fromEntries(countries.map(c => [c.code, c])), [countries])
  const max = Math.max(1, ...countries.map(c => c.visitors))
  const shade = n => (n ? SHADES[Math.min(SHADES.length - 1, Math.floor((n / max) * (SHADES.length - 0.001)))] : '#ebe8f5')
  const label = c => `${countryName(c)}: ${by[c]?.visitors || 0} visitors`
  return (
    <div>
      <svg viewBox="0 30 960 450" className="wmap" role="img" aria-label={`World map of visitors by country. ${countries.slice(0, 5).map(c => `${countryName(c.code)} ${c.visitors}`).join(', ')}`}>
        {Object.entries(world.paths).map(([c, d]) => (
          <path key={c} d={d} fill={shade(by[c]?.visitors)} stroke={selected === c ? '#111827' : '#fff'} strokeWidth={selected === c ? 1.6 : 0.5}
            onClick={() => by[c] && onPick(selected === c ? '' : c)} style={{ cursor: by[c] ? 'pointer' : 'default' }}><title>{label(c)}</title></path>
        ))}
        {Object.entries(world.dots).filter(([c]) => by[c]).map(([c, [x, y]]) => (
          <circle key={c} cx={x} cy={y} r={5 + Math.min(8, (by[c].visitors / max) * 8)} fill="#6d28d9" fillOpacity=".85" stroke="#fff" strokeWidth="1.2" style={{ cursor: 'pointer' }} onClick={() => onPick(selected === c ? '' : c)}><title>{label(c)}</title></circle>
        ))}
      </svg>
      <div className="legend" aria-hidden="true"><span>Fewer</span>{SHADES.map(s => <i key={s} style={{ background: s }} />)}<span>More visitors</span></div>
    </div>
  )
}

export default function Analytics({ leads, view = 'overview' }) {
  const [days, setDays] = useState(30)
  const [country, setCountry] = useState('')
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => { setD(null); api(`/api/admin/analytics?days=${days}${country ? `&country=${country}` : ''}`).then(setD).catch(e => setErr(e.message)) }, [days, country])

  const total = d ? d.countries.reduce((a, c) => a + c.visitors, 0) : 0
  const known = d ? d.countries.filter(c => c.code !== 'ZZ') : []
  const svc = useMemo(() => d ? SERVICE.map(c => d.countries.find(x => x.code === c) || { code: c, visitors: 0, views: 0, leads: 0 }) : [], [d])
  if (err) return <p className="err">{err}</p>
  if (!d) return <p>Loading…</p>
  const conv = d.visitors ? ((d.leads / d.visitors) * 100).toFixed(1) : '0.0'
  const sourceLeads = Object.fromEntries(d.leadSources.map(x => [x.k, x.v]))
  const pageLeads = Object.fromEntries(d.leadPages.map(x => [x.k, x.v]))
  const topPage = d.pages[0]
  const topCountry = known[0]
  const topSource = d.sources[0]
  const insights = [
    d.leads === 0 ? ['Needs attention', 'No enquiries were recorded in this period. Check the demo form and strengthen calls to action on your most-viewed pages.', 'amber'] : ['Conversion', `${conv}% of tracked visitors became enquiries. Compare this by source and landing page below.`, 'green'],
    topPage ? ['Top content', `${topPage.k} leads with ${topPage.views} page views from ${topPage.visitors} visitors.`, 'blue'] : ['Content', 'Traffic data will reveal which pages parents value most.', 'gray'],
    topSource?.k === 'direct' && d.sources.length === 1 ? ['Attribution gap', 'All arrivals are marked direct. Search, social and campaign details appear only when browsers send a referrer or UTM parameters.', 'amber'] : ['Best source', topSource ? `${srcLabel(topSource.k)} brought ${topSource.v} tracked arrivals.` : 'No acquisition source recorded yet.', 'purple'],
    topCountry ? ['Strongest market', `${countryName(topCountry.code)} generated ${topCountry.visitors} visitors and ${topCountry.leads} enquiries.`, 'teal'] : ['Market', 'Country data appears when your host forwards a trusted country header.', 'gray'],
  ]

  function exportCsv() {
    const rows = [['Page', 'Visitors', 'Views', 'Views per visitor', 'Enquiries']]
    d.pages.forEach(p => rows.push([p.k, p.visitors, p.views, p.visitors ? (p.views / p.visitors).toFixed(1) : 0, pageLeads[p.k] || 0]))
    rows.push([], ['Country', 'Visitors', 'Views', 'Enquiries'])
    d.countries.forEach(c => rows.push([countryName(c.code), c.visitors, c.views, c.leads]))
    const blob = new Blob([rows.map(r => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `reading-owl-analytics-${days}d.csv`; a.click(); URL.revokeObjectURL(a.href)
  }

  const change = (now, before) => (before ? Math.round(((now - before) / before) * 100) : null)
  const kpis = [
    ['Visitors', d.visitors.toLocaleString(), change(d.visitors, d.prev.visitors), 'globe', 'violet'],
    ['Page views', d.pageViews.toLocaleString(), change(d.pageViews, d.prev.pageViews), 'file', 'blue'],
    ['Enquiries', d.leads.toLocaleString(), change(d.leads, d.prev.leads), 'inbox', 'pink'],
    ['Visitor → enquiry', `${conv}%`, null, 'target', 'green'],
  ]
  const minor = [
    ['Pages / visitor', d.visitors ? (d.pageViews / d.visitors).toFixed(1) : '0'],
    ['Demo actions', (d.actions?.demo_click || 0) + (d.actions?.demo_booked || 0)],
    ['Demos confirmed', d.actions?.demo_booked || 0],
    ['WhatsApp clicks', d.actions?.whatsapp_click || 0],
    ['Countries', known.length],
    ['Active now', d.live],
  ]
  const visits = Object.fromEntries(d.sources.map(x => [x.k, x.v]))
  const allVisits = d.sources.reduce((a, x) => a + x.v, 0)
  // Sources that send enquiries without a website visit (Meta lead forms) still get a row.
  const sourceRows = [...d.sources.map(x => x.k), ...d.leadSources.map(x => x.k).filter(k => !(k in visits))]
  const markets = [...d.countries, ...(country ? [] : svc.filter(c => !d.countries.some(x => x.code === c.code)))]
  const rate = (n, of) => (of ? `${((n / of) * 100).toFixed(1)}%` : '—')
  const ICON = { green: 'check', amber: 'help', blue: 'file', purple: 'external', teal: 'globe', gray: 'help' }

  return (
    <div className="an">
      <div className="an-bar">
        <div><small>Updated {d.last ? new Date(d.last).toLocaleString() : 'when visits arrive'}</small>{country && <button className="chip-x" onClick={() => setCountry('')}>Country: {countryName(country)} ✕</button>}</div>
        <div><div className="an-seg" role="group" aria-label="Date range">{[1, 7, 30, 90, 365].map(r => <button key={r} type="button" aria-pressed={days === r} onClick={() => setDays(r)}>{r === 1 ? 'Today (UTC)' : r === 365 ? '1 year' : `${r} days`}</button>)}</div><button type="button" className="btn small ghost" onClick={exportCsv}>Export CSV</button></div>
      </div>
      {!d.tracking && <p className="help note">No visits recorded yet. Tracking is switched on for the public website; numbers appear here as real visitors arrive. If every visitor shows as “Unknown” country, make sure your web server passes the visitor IP (<code>X-Forwarded-For</code>).</p>}

      {view === 'overview' && <>
      <div className="an-kpis">{kpis.map(([label, value, diff, icon, tone]) => (
        <div key={label}><span className={`an-ico ${tone}`}><Icon name={icon} size={19} /></span><small>{label}</small><b>{value}</b>
          {diff === null ? <em>{label.startsWith('Visitor →') ? 'of tracked visitors' : 'no earlier period'}</em> : <em className={diff < 0 ? 'down' : 'up'}>{diff >= 0 ? '↑' : '↓'} {Math.abs(diff)}% vs prior</em>}
        </div>
      ))}</div>
      <dl className="an-minor">{minor.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </>}

      {view === 'overview' && <>
        <div className="an-two wide">
          <Card title="Visitors over time">{d.visitors ? <Bars data={d.hours || d.series} color="#7c3aed" /> : <Empty>No visitors in this period.</Empty>}</Card>
          <Card title="Traffic sources">{d.sources.length ? <HBars data={d.sources.map(s => ({ label: srcLabel(s.k), value: s.v, icon: <Brand name={s.k} /> }))} color="#7c3aed" /> : <Empty>No data yet.</Empty>}</Card>
        </div>
        <div className="an-notes">{insights.map(([title, text, tone]) => <div className={tone} key={title}><span><Icon name={ICON[tone]} size={17} /></span><div><b>{title}</b><p>{text}</p></div></div>)}</div>
      </>}

      {view === 'sources' && <>
        <Card title="Acquisition and conversion" action={<small className="muted">A dash means the source sends enquiries without visiting the site</small>}>
          {sourceRows.length ? <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Source</th><th>Visitors</th><th>Traffic share</th><th>Enquiries</th><th>Conversion</th></tr></thead>
            <tbody>{sourceRows.map(k => { const v = visits[k] || 0, n = sourceLeads[k] || 0; return <tr key={k}><td><b><Brand name={k} /> {k === 'unknown' ? 'Before tracking' : srcLabel(k)}</b></td><td>{v || '—'}</td><td>{v ? pct(v, allVisits) : '—'}</td><td>{n}</td><td>{rate(n, v)}</td></tr> })}</tbody>
          </table></div> : <Empty>No acquisition data yet.</Empty>}
        </Card>
        <div className="an-two">
          <Card title="Search discovery">{d.engines.length ? <><HBars data={d.engines.map(e => ({ label: e.k, value: e.v }))} color="#7c3aed" /><h5>Organic landing pages</h5><ul className="mini">{d.organicLanding.slice(0, 8).map(x => <li key={x.k}><div><b>{x.k}</b></div><div className="r"><b>{x.v}</b><small>visitors</small></div></li>)}</ul></> : <Empty>No organic search visits recorded yet. Verify Search Console and submit the sitemap.</Empty>}</Card>
          <Card title="Devices and referrers">
            <HBars data={d.devices.map(x => ({ label: x.k, value: x.v }))} color="#7c3aed" />
            {d.referrers.length > 0 && <><h5>Referring sites</h5><HBars data={d.referrers.slice(0, 5).map(x => ({ label: x.k, value: x.v }))} color="#0284c7" /></>}
          </Card>
        </div>
      </>}

      {view === 'countries' && <Card title="Visitors by country" action={<small className="muted">Click a country to filter the whole page</small>}>
        {d.countries.length ? <WorldChoropleth countries={d.countries.filter(c => c.code !== 'ZZ')} selected={country} onPick={setCountry} /> : <Empty>No country data yet.</Empty>}
        <div className="tbl-wrap" style={{ marginTop: 14 }}><table className="tbl">
          <thead><tr><th>Country</th><th>Visitors</th><th>Share</th><th>Page views</th><th>Enquiries</th><th>Conversion</th></tr></thead>
          <tbody>{markets.slice(0, 20).map(c => (
            <tr key={c.code} tabIndex={c.code === 'ZZ' ? undefined : 0} onClick={() => c.code !== 'ZZ' && setCountry(country === c.code ? '' : c.code)} onKeyDown={e => e.key === 'Enter' && c.code !== 'ZZ' && setCountry(c.code)}>
              <td><b>{countryName(c.code)}</b>{SERVICE.includes(c.code) && <span className="an-tag">You teach here</span>}{c.code === 'ZZ' && <small>Country could not be matched</small>}</td>
              <td>{c.visitors}</td>
              <td><div className="an-share"><i style={{ width: `${(c.visitors / Math.max(1, total)) * 100}%` }} /><span>{Math.round((c.visitors / Math.max(1, total)) * 100)}%</span></div></td>
              <td>{c.views}</td><td>{c.leads}</td><td>{c.code === 'ZZ' ? '—' : rate(c.leads, c.visitors)}</td>
            </tr>))}</tbody>
        </table></div>
      </Card>}

      {view === 'pages' && <>
        <Card title="Page performance" action={<small className="muted">Improve busy pages with few enquiries first</small>}>
          {d.pages.length ? <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Page</th><th>Visitors</th><th>Views</th><th>Views / visitor</th><th>Traffic share</th><th>Enquiries</th></tr></thead>
            <tbody>{d.pages.slice(0, 30).map(p => <tr key={p.k}><td><a href={p.k} target="_blank" rel="noreferrer"><b>{p.k}</b></a></td><td>{p.visitors}</td><td>{p.views}</td><td>{p.visitors ? (p.views / p.visitors).toFixed(1) : '—'}</td><td>{pct(p.views, d.pageViews)}</td><td>{pageLeads[p.k] || 0}</td></tr>)}</tbody>
          </table></div> : <Empty>No page data yet.</Empty>}
        </Card>
        <div className="an-two">
          <Card title="Where people land">{d.landing.length ? <HBars data={d.landing.slice(0, 8).map(x => ({ label: x.k, value: x.v }))} color="#7c3aed" /> : <Empty>No data yet.</Empty>}</Card>
          <Card title="Which pages produce enquiries">{d.leadPages.length ? <HBars data={d.leadPages.map(x => ({ label: x.k, value: x.v }))} color="#db2777" /> : <Empty>New enquiries will record the page they came from.</Empty>}</Card>
        </div>
      </>}

      {view === 'health' && <>
        <div className="an-two">
          <Card title="Site health: missing pages">{d.notFound.length ? <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Missing URL</th><th>Hits</th><th>Last seen</th></tr></thead><tbody>{d.notFound.map(n => <tr key={n.k}><td><code>{n.k}</code></td><td>{n.v}</td><td>{new Date(n.last).toLocaleString()}</td></tr>)}</tbody></table></div> : <Empty>No 404 visits recorded in this period.</Empty>}</Card>
        <Card title="Data quality" action={<small className="muted">How far to trust these numbers</small>}>
          <ul className="mini">
            <li><div><b>Tracked page views</b><small>Bots, admin pages and Do Not Track visitors are excluded</small></div><div className="r"><b>{d.quality.events.toLocaleString()}</b></div></li>
            <li><div><b>Country known</b><small>{d.quality.unknownPct > 30 ? 'Low: the web server is not forwarding a country header (for example cf-ipcountry from Cloudflare)' : 'Healthy'}</small></div><div className="r"><Pill tone={d.quality.unknownPct > 30 ? 'amber' : 'green'}>{100 - d.quality.unknownPct}%</Pill></div></li>
            <li><div><b>Visitors</b><small>Counted per day, so a returning visitor on another day is counted again</small></div><div className="r"><b>{d.visitors.toLocaleString()}</b></div></li>
            <li><div><b>Enquiries</b><small>Taken from the enquiries list, so they are exact</small></div><div className="r"><b>{d.leads}</b></div></li>
          </ul>
        </Card>
        </div>
        <p className="help">Privacy-friendly: no cookies, no IP addresses stored (country is looked up on the server and discarded), visitors are counted per day. People using Do Not Track are not counted. Admin visits and bots are excluded.</p>
      </>}
    </div>
  )
}
