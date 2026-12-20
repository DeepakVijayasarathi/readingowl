'use client'
import { useEffect, useMemo, useState } from 'react'
import world from '@/lib/worldall.json'
import { api, Bars, Card, Empty, HBars, Pill, Stat } from './ui'

const dn = typeof Intl !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null
export const countryName = c => (c === 'ZZ' || !c ? 'Unknown' : (() => { try { return dn.of(c) } catch { return c } })())
const SERVICE = ['IN', 'SG', 'AU', 'AE', 'US', 'GB']
const SHADES = ['#fde3cc', '#fbc293', '#f79a56', '#ee6c1f', '#c2410c']
const SRC = { organic: 'Organic search', direct: 'Direct', social: 'Social', referral: 'Referral sites', campaign: 'Campaigns' }
export const srcLabel = k => SRC[k] || k

export const delta = (a, b) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}% vs prior` : 'no prior period')
const pct = (n, total) => total ? `${Math.round((n / total) * 100)}%` : '0%'
const csvCell = value => `"${String(value ?? '').replace(/"/g, '""')}"`

export function WorldChoropleth({ countries, selected, onPick }) {
  const by = useMemo(() => Object.fromEntries(countries.map(c => [c.code, c])), [countries])
  const max = Math.max(1, ...countries.map(c => c.visitors))
  const shade = n => (n ? SHADES[Math.min(SHADES.length - 1, Math.floor((n / max) * (SHADES.length - 0.001)))] : '#efe6db')
  const label = c => `${countryName(c)}: ${by[c]?.visitors || 0} visitors`
  return (
    <div>
      <svg viewBox="0 30 960 450" className="wmap" role="img" aria-label={`World map of visitors by country. ${countries.slice(0, 5).map(c => `${countryName(c.code)} ${c.visitors}`).join(', ')}`}>
        {Object.entries(world.paths).map(([c, d]) => (
          <path key={c} d={d} fill={shade(by[c]?.visitors)} stroke={selected === c ? '#1f2a44' : '#fff'} strokeWidth={selected === c ? 1.6 : 0.5}
            onClick={() => by[c] && onPick(selected === c ? '' : c)} style={{ cursor: by[c] ? 'pointer' : 'default' }}><title>{label(c)}</title></path>
        ))}
        {Object.entries(world.dots).filter(([c]) => by[c]).map(([c, [x, y]]) => (
          <circle key={c} cx={x} cy={y} r={5 + Math.min(8, (by[c].visitors / max) * 8)} fill="#ee6c1f" fillOpacity=".85" stroke="#fff" strokeWidth="1.2" style={{ cursor: 'pointer' }} onClick={() => onPick(selected === c ? '' : c)}><title>{label(c)}</title></circle>
        ))}
      </svg>
      <div className="legend" aria-hidden="true"><span>Fewer</span>{SHADES.map(s => <i key={s} style={{ background: s }} />)}<span>More visitors</span></div>
    </div>
  )
}

export default function Analytics({ leads }) {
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

  return (
    <div>
      <div className="adm-bar">
        <div className="row">{country && <button className="chip-x" onClick={() => setCountry('')}>Country: {countryName(country)} ✕</button>}</div>
        <div className="row analytics-actions"><small className="data-fresh">Updated {d.last ? new Date(d.last).toLocaleString() : 'when visits arrive'}</small><button className="btn small ghost" onClick={exportCsv}>Export CSV</button><div className="seg" role="group" aria-label="Date range">{[1, 7, 30, 90, 365].map(r => <button key={r} className={days === r ? 'on' : ''} onClick={() => setDays(r)}>{r === 1 ? 'Today (UTC)' : r === 365 ? '1 year' : `${r} days`}</button>)}</div></div>
      </div>
      {!d.tracking && <p className="help note">No visits recorded yet. Tracking is switched on for the public website; numbers appear here as real visitors arrive. If every visitor shows as “Unknown” country, make sure your web server passes the visitor IP (<code>X-Forwarded-For</code>).</p>}
      <div className="stats">
        <Stat label="Visitors" value={d.visitors.toLocaleString()} sub={days > 1 ? `unique per day · ${delta(d.visitors, d.prev.visitors)}` : delta(d.visitors, d.prev.visitors)} />
        <Stat label="Page views" value={d.pageViews.toLocaleString()} sub={delta(d.pageViews, d.prev.pageViews)} />
        <Stat label="Pages / visitor" value={d.visitors ? (d.pageViews / d.visitors).toFixed(1) : '0'} sub="content depth" />
        <Stat label="Enquiries" value={d.leads} sub={`${conv}% visitor → enquiry`} tone={d.leads ? '' : 'hot'} />
        <Stat label="Demo actions" value={(d.actions?.demo_click || 0) + (d.actions?.demo_booked || 0)} sub={`${d.actions?.demo_booked || 0} confirmed in scheduler`} />
        <Stat label="Level checks" value={(d.actions?.quiz_l1 || 0) + (d.actions?.quiz_l2 || 0) + (d.actions?.quiz_l3 || 0)} sub={`L1 ${d.actions?.quiz_l1 || 0} · L2 ${d.actions?.quiz_l2 || 0} · L3 ${d.actions?.quiz_l3 || 0}`} />
        <Stat label="App download clicks" value={d.actions?.app_click || 0} sub="Download app buttons" />
        <Stat label="WhatsApp clicks" value={d.actions?.whatsapp_click || 0} sub="high-intent conversations" />
        <Stat label="Active now" value={d.live} sub="last 5 minutes" tone={d.live ? '' : ''} />
        <Stat label="Countries" value={known.length} sub="reached in period" />
      </div>
      <div className="insight-grid">{insights.map(([title, text, tone]) => <div className={`insight ${tone}`} key={title}><b>{title}</b><p>{text}</p></div>)}</div>
      <div className="cols">
        <Card title="Visitors over time" className="wide">{d.visitors ? <><Bars data={d.hours || d.series} /><div className="axis"><span>{d.hours ? '00:00 UTC' : d.series[0].label.slice(5)}</span><span>{d.hours ? '23:00 UTC' : d.series.at(-1).label.slice(5)}</span></div></> : <Empty>No visitors in this period.</Empty>}</Card>
        <Card title="Traffic sources"><HBars data={d.sources.map(s => ({ label: srcLabel(s.k), value: s.v }))} color="var(--t)" /></Card>
      </div>

      <Card title="Acquisition and conversion" action={<small className="muted">How visitors found the website</small>}>
        {d.sources.length ? <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Source</th><th>Visitors</th><th>Traffic share</th><th>Enquiries</th><th>Conversion</th></tr></thead>
          <tbody>{d.sources.map(s => { const leads = sourceLeads[s.k] || 0; return <tr key={s.k}><td><b>{srcLabel(s.k)}</b></td><td>{s.v}</td><td>{pct(s.v, d.sources.reduce((a, x) => a + x.v, 0))}</td><td>{leads}</td><td>{s.v ? ((leads / s.v) * 100).toFixed(1) + '%' : '—'}</td></tr> })}</tbody>
        </table></div> : <Empty>No acquisition data yet.</Empty>}
      </Card>

      <Card title="Visitors by country" action={<small className="muted">Click a country to filter the whole dashboard</small>}>
        {known.length || d.countries.length ? <WorldChoropleth countries={d.countries.filter(c => c.code !== 'ZZ')} selected={country} onPick={setCountry} /> : <Empty>No country data yet.</Empty>}
        {d.countries.length > 0 && (
          <div className="tbl-wrap" style={{ marginTop: 14 }}><table className="tbl">
            <thead><tr><th>Country</th><th>Visitors</th><th>Share</th><th>Page views</th><th>Enquiries</th><th>Conversion</th></tr></thead>
            <tbody>{d.countries.slice(0, 15).map(c => (
              <tr key={c.code} tabIndex={c.code === 'ZZ' ? undefined : 0} onClick={() => c.code !== 'ZZ' && setCountry(country === c.code ? '' : c.code)} onKeyDown={e => e.key === 'Enter' && c.code !== 'ZZ' && setCountry(c.code)}>
                <td><b>{countryName(c.code)}</b><small>{c.code === 'ZZ' ? 'IP could not be matched' : c.code}</small></td>
                <td>{c.visitors}</td>
                <td><div className="share"><i style={{ width: `${(c.visitors / Math.max(1, total)) * 100}%` }} /><span>{Math.round((c.visitors / Math.max(1, total)) * 100)}%</span></div></td>
                <td>{c.views}</td><td>{c.leads}</td><td>{c.visitors ? ((c.leads / c.visitors) * 100).toFixed(1) + '%' : '—'}</td>
              </tr>))}</tbody>
          </table></div>
        )}
      </Card>

      {!country && <Card title="Your target markets" action={<small className="muted">Countries you teach in</small>}>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Market</th><th>Visitors</th><th>Page views</th><th>Enquiries</th><th>Conversion</th></tr></thead>
          <tbody>{svc.map(c => <tr key={c.code} tabIndex={0} onClick={() => setCountry(c.code)} onKeyDown={e => e.key === 'Enter' && setCountry(c.code)}><td><b>{countryName(c.code)}</b></td><td>{c.visitors}</td><td>{c.views}</td><td>{c.leads}</td><td>{c.visitors ? ((c.leads / c.visitors) * 100).toFixed(1) + '%' : '—'}</td></tr>)}</tbody>
        </table></div>
      </Card>}

      {d.leads > 0 && <div className="cols">
        <Card title="Which pages produce enquiries">{d.leadPages.length ? <HBars data={d.leadPages.map(x => ({ label: x.k, value: x.v }))} /> : <Empty>New enquiries will record the page they came from.</Empty>}</Card>
        <Card title="Enquiries by source"><HBars data={d.leadSources.map(x => ({ label: x.k === 'unknown' ? 'Before tracking' : srcLabel(x.k), value: x.v }))} color="var(--t)" /></Card>
      </div>}
      <div className="cols three">
        <Card title="Top pages">{d.pages.length ? <ul className="mini">{d.pages.slice(0, 8).map(p => <li key={p.k}><div><b>{p.k}</b></div><div className="r"><b>{p.views}</b><small>{p.visitors} visitors</small></div></li>)}</ul> : <Empty>No data yet.</Empty>}</Card>
        <Card title="Where people land">{d.landing.length ? <ul className="mini">{d.landing.slice(0, 8).map(p => <li key={p.k}><div><b>{p.k}</b></div><div className="r"><b>{p.v}</b></div></li>)}</ul> : <Empty>No data yet.</Empty>}</Card>
        <Card title="Devices & referrers">
          <HBars data={d.devices.map(x => ({ label: x.k, value: x.v }))} color="var(--c-pu)" />
          {d.referrers.length > 0 && <><h5>Referring sites</h5><HBars data={d.referrers.slice(0, 5).map(x => ({ label: x.k, value: x.v }))} color="var(--c-bl)" /></>}
        </Card>
      </div>
      <Card title="Page performance" action={<small className="muted">Use this to improve high-traffic, low-conversion pages first</small>}>
        {d.pages.length ? <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Page</th><th>Visitors</th><th>Views</th><th>Views / visitor</th><th>Traffic share</th><th>Enquiries</th></tr></thead>
          <tbody>{d.pages.slice(0, 30).map(p => <tr key={p.k}><td><a href={p.k} target="_blank" rel="noreferrer"><b>{p.k}</b></a></td><td>{p.visitors}</td><td>{p.views}</td><td>{p.visitors ? (p.views / p.visitors).toFixed(1) : '—'}</td><td>{pct(p.views, d.pageViews)}</td><td>{pageLeads[p.k] || 0}</td></tr>)}</tbody>
        </table></div> : <Empty>No page data yet.</Empty>}
      </Card>
      <div className="cols">
        <Card title="Search discovery">{d.engines.length ? <><HBars data={d.engines.map(e => ({ label: e.k, value: e.v }))} /><h5>Organic landing pages</h5><ul className="mini">{d.organicLanding.slice(0, 8).map(x => <li key={x.k}><div><b>{x.k}</b></div><div className="r"><b>{x.v}</b><small>visitors</small></div></li>)}</ul></> : <Empty>No organic search visits recorded yet. Verify Search Console and submit the sitemap.</Empty>}</Card>
        <Card title="Site health: missing pages">{d.notFound.length ? <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Missing URL</th><th>Hits</th><th>Last seen</th></tr></thead><tbody>{d.notFound.map(n => <tr key={n.k}><td><code>{n.k}</code></td><td>{n.v}</td><td>{new Date(n.last).toLocaleString()}</td></tr>)}</tbody></table></div> : <Empty>No 404 visits recorded in this period.</Empty>}</Card>
      </div>
      <Card title="Data quality" action={<small className="muted">How far to trust these numbers</small>}>
        <ul className="mini">
          <li><div><b>Tracked page views</b><small>Bots, admin pages and Do Not Track visitors are excluded</small></div><div className="r"><b>{d.quality.events.toLocaleString()}</b></div></li>
          <li><div><b>Country known</b><small>{d.quality.unknownPct > 30 ? 'Low: many of these visits were recorded before country lookup was switched on, or came from addresses that could not be matched' : 'Healthy'}</small></div><div className="r"><Pill tone={d.quality.unknownPct > 30 ? 'amber' : 'green'}>{100 - d.quality.unknownPct}%</Pill></div></li>
          <li><div><b>Visitors</b><small>Counted per day, so a returning visitor on another day is counted again</small></div><div className="r"><b>{d.visitors.toLocaleString()}</b></div></li>
          <li><div><b>Enquiries</b><small>Taken from the enquiries list, so they are exact</small></div><div className="r"><b>{d.leads}</b></div></li>
        </ul>
      </Card>
      <p className="help">Privacy-friendly: no cookies, no IP addresses stored (country is looked up on the server and discarded), visitors are counted per day. People using Do Not Track are not counted. Admin visits and bots are excluded.</p>
    </div>
  )
}
