'use client'
import { useEffect, useMemo, useState } from 'react'
import world from '@/lib/worldall.json'
import { api, Bars, Card, Empty, HBars, Stat } from './ui'

const dn = typeof Intl !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null
export const countryName = c => (c === 'ZZ' || !c ? 'Unknown' : (() => { try { return dn.of(c) } catch { return c } })())
const SERVICE = ['IN', 'SG', 'AU', 'AE', 'US', 'GB']
const SHADES = ['#fde3cc', '#fbc293', '#f79a56', '#ee6c1f', '#c2410c']
const SRC = { organic: 'Organic search', direct: 'Direct', social: 'Social', referral: 'Referral sites', campaign: 'Campaigns' }
export const srcLabel = k => SRC[k] || k

export const delta = (a, b) => (b ? `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}% vs prior` : 'no prior period')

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

  return (
    <div>
      <div className="adm-bar">
        <div className="row">{country && <button className="chip-x" onClick={() => setCountry('')}>Country: {countryName(country)} ✕</button>}</div>
        <div className="seg" role="group" aria-label="Date range">{[7, 30, 90].map(r => <button key={r} className={days === r ? 'on' : ''} onClick={() => setDays(r)}>{r} days</button>)}</div>
      </div>
      {!d.tracking && <p className="help note">No visits recorded yet. Tracking is switched on for the public website; numbers appear here as real visitors arrive. If every visitor shows as “Unknown” country, make sure your web server passes the visitor IP (<code>X-Forwarded-For</code>).</p>}
      <div className="stats">
        <Stat label="Visitors" value={d.visitors.toLocaleString()} sub={delta(d.visitors, d.prev.visitors)} />
        <Stat label="Page views" value={d.pageViews.toLocaleString()} sub={delta(d.pageViews, d.prev.pageViews)} />
        <Stat label="Pages / visitor" value={d.visitors ? (d.pageViews / d.visitors).toFixed(1) : '0'} sub="content depth" />
        <Stat label="Enquiries" value={d.leads} sub={`${conv}% visitor → enquiry`} tone={d.leads ? '' : 'hot'} />
        <Stat label="Countries" value={known.length} sub="reached in period" />
      </div>
      <div className="cols">
        <Card title="Visitors over time" className="wide">{d.visitors ? <><Bars data={d.series} /><div className="axis"><span>{d.series[0].label.slice(5)}</span><span>{d.series.at(-1).label.slice(5)}</span></div></> : <Empty>No visitors in this period.</Empty>}</Card>
        <Card title="Traffic sources"><HBars data={d.sources.map(s => ({ label: srcLabel(s.k), value: s.v }))} color="var(--t)" /></Card>
      </div>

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
      <p className="help">Privacy-friendly: no cookies, no IP addresses stored (country is looked up on the server and discarded), visitors are counted per day. People using Do Not Track are not counted. Admin visits and bots are excluded.</p>
    </div>
  )
}
