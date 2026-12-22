import path from 'path'
import fs from 'fs/promises'
import crypto from 'crypto'
import { readFileSync } from 'fs'
import { Reader } from 'maxmind'
import { DATA_DIR } from './dataDir'

// First-party, cookie-free analytics. No IP address is ever stored: the country is looked up
// offline and a daily-rotating hash stands in for "who", so visitors cannot be followed across days.
const file = `${DATA_DIR}/visits.ndjson`
const DAY = 864e5
export const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|monitor|uptime|preview|curl|wget|python|axios|java\/|go-http|scrapy|facebookexternalhit|whatsapp|telegram|discord|gtmetrix|pingdom/i

export function clientIp(h) {
  const xff = (h.get('x-forwarded-for') || '').split(',')[0].trim()
  return xff || h.get('x-real-ip') || h.get('cf-connecting-ip') || ''
}
// Offline IP-to-country table (public domain, CC0). The IP is only used for this lookup and never stored.
let geoDb
function countryFromIp(ip) {
  if (!ip) return ''
  try {
    geoDb ||= new Reader(readFileSync(path.join(process.cwd(), 'node_modules/@ip-location-db/geo-whois-asn-country-mmdb/geo-whois-asn-country.mmdb')))
    return geoDb.get(ip)?.country_code || ''
  } catch { return '' }
}

// Fallback when the server sees no usable IP: the browser's time zone points to a country.
let zones
function countryFromZone(tz) {
  if (!tz) return ''
  if (!zones) {
    zones = new Map()
    for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) {
      const c = String.fromCharCode(a, b)
      try { const l = new Intl.Locale('und-' + c); for (const z of (l.getTimeZones?.() || l.timeZones || [])) if (!zones.has(z)) zones.set(z, c) } catch {}
    }
    // Both spellings of renamed zones, and the main zones of the countries taught in.
    Object.entries({ 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Singapore': 'SG', 'Asia/Dubai': 'AE', 'Europe/London': 'GB', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Brisbane': 'AU', 'Australia/Perth': 'AU' }).forEach(([z, c]) => zones.set(z, c))
  }
  return zones.get(tz) || ''
}

// Order of trust: a country header from a CDN, then the IP address, then the browser time zone.
export function countryOf(h, tz) {
  const cf = (h.get('cf-ipcountry') || h.get('x-vercel-ip-country') || h.get('x-country-code') || '').toUpperCase()
  if (/^[A-Z]{2}$/.test(cf) && cf !== 'XX') return cf
  return countryFromIp(clientIp(h)) || countryFromZone(tz) || 'ZZ'
}
export function deviceOf(ua) {
  if (/ipad|tablet|kindle|playbook/i.test(ua)) return 'tablet'
  if (/mobi|iphone|android/i.test(ua)) return 'mobile'
  return 'desktop'
}

const SEARCH = { google: 'Google', bing: 'Bing', duckduckgo: 'DuckDuckGo', yahoo: 'Yahoo', baidu: 'Baidu', yandex: 'Yandex', ecosia: 'Ecosia', brave: 'Brave', startpage: 'Startpage', qwant: 'Qwant' }
const SOCIAL = /facebook|instagram|t\.co$|twitter|^x\.com|youtube|youtu\.be|whatsapp|wa\.me|linkedin|pinterest|reddit|telegram|threads/i
export function classify(refHost, medium, ownHost) {
  const h = String(refHost || '').toLowerCase().replace(/^www\./, '')
  if (/^(cpc|ppc|paid|email|newsletter|banner)$/i.test(medium || '')) return { src: 'campaign', eng: '' }
  if (!h || h === ownHost) return { src: 'direct', eng: '' }
  const hit = Object.keys(SEARCH).find(k => h.includes(k + '.') || h.startsWith(k))
  if (hit) return { src: 'organic', eng: SEARCH[hit] }
  if (SOCIAL.test(h)) return { src: 'social', eng: '' }
  return { src: 'referral', eng: '' }
}

export function visitorHash(h, ua, day) {
  const salt = (process.env.SESSION_SECRET || 'ro') + day
  return crypto.createHash('sha256').update(salt + '|' + clientIp(h) + '|' + ua).digest('hex').slice(0, 12)
}

let writes = 0
export async function record(evt) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.appendFile(file, JSON.stringify(evt) + '\n')
  if (++writes % 300 === 0) prune().catch(() => {})
}
async function prune() {
  const st = await fs.stat(file).catch(() => null)
  if (!st || st.size < 4e6) return
  const keep = Date.now() - 120 * DAY
  const lines = (await fs.readFile(file, 'utf8')).split('\n').filter(l => { try { return JSON.parse(l).t >= keep } catch { return false } })
  await fs.writeFile(file + '.tmp', lines.join('\n') + '\n'); await fs.rename(file + '.tmp', file)
}
async function readSince(ms) {
  let txt = ''
  try { txt = await fs.readFile(file, 'utf8') } catch { return [] }
  const out = []
  for (const l of txt.split('\n')) { if (!l) continue; try { const e = JSON.parse(l); if (e.t >= ms) out.push(e) } catch {} }
  return out
}

const ALIAS = { usa: 'US', 'united states': 'US', 'u.s.': 'US', 'u.s.a': 'US', america: 'US', uk: 'GB', 'u.k.': 'GB', england: 'GB', scotland: 'GB', britain: 'GB', 'great britain': 'GB', uae: 'AE', dubai: 'AE', 'abu dhabi': 'AE', 'united arab emirates': 'AE', bharat: 'IN' }
let nameMap
export function countryCodeFromName(name) {
  const n = String(name || '').trim().toLowerCase()
  if (!n) return ''
  if (ALIAS[n]) return ALIAS[n]
  if (!nameMap) {
    nameMap = new Map()
    const dn = new Intl.DisplayNames(['en'], { type: 'region' })
    for (let a = 65; a <= 90; a++) for (let b = 65; b <= 90; b++) { const c = String.fromCharCode(a, b); try { const x = dn.of(c); if (x && x !== c) nameMap.set(x.toLowerCase(), c) } catch {} }
  }
  return nameMap.get(n) || ''
}

export const leadCode = l => countryCodeFromName(l.country) || l.geo || 'ZZ'
const top = (obj, n = 10) => Object.entries(obj).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.v - a.v).slice(0, n)
const bump = (o, k, key = 'v', by = 1) => { (o[k] ||= { v: 0, pv: 0, vis: new Set() })[key] += by; return o[k] }

function summarise(events, leads, from, to, days) {
  const vis = new Set(), pages = {}, countries = {}, sources = {}, engines = {}, refs = {}, devices = {}, landing = {}, organicLanding = {}, organicCountries = {}, notFound = {}, actions = {}, series = {}
  let pv = 0
  for (const e of events) {
    if (e.a) { actions[e.a] = (actions[e.a] || 0) + 1; continue }
    pv++; vis.add(e.v)
    const d = new Date(e.t).toISOString().slice(0, 10)
    const s = (series[d] ||= { pv: 0, vis: new Set() }); s.pv++; s.vis.add(e.v)
    const c = (countries[e.c] ||= { pv: 0, vis: new Set() }); c.pv++; c.vis.add(e.v)
    if (e.n) { const n = (notFound[e.p] ||= { v: 0, last: 0 }); n.v++; n.last = Math.max(n.last, e.t); continue }
    const p = (pages[e.p] ||= { pv: 0, vis: new Set() }); p.pv++; p.vis.add(e.v)
    const dv = (devices[e.d] ||= new Set()); dv.add(e.v)
    if (e.e) {
      const sv = (sources[e.s] ||= new Set()); sv.add(e.v)
      if (e.eng) (engines[e.eng] ||= new Set()).add(e.v)
      if (e.r && e.s === 'referral') (refs[e.r] ||= new Set()).add(e.v)
      const l = (landing[e.p] ||= new Set()); l.add(e.v)
      if (e.s === 'organic') { (organicLanding[e.p] ||= new Set()).add(e.v); (organicCountries[e.c] ||= new Set()).add(e.v) }
    }
  }
  const sz = o => Object.entries(o).map(([k, s]) => ({ k, v: s.size })).sort((a, b) => b.v - a.v)
  const rows = [], cur = new Date(to)
  for (let i = days - 1; i >= 0; i--) { const t = new Date(cur.getTime() - i * DAY).toISOString().slice(0, 10); rows.push({ label: t, value: series[t]?.vis.size || 0, pv: series[t]?.pv || 0 }) }
  const leadBy = {}, leadSrc = {}, leadPage = {}
  for (const l of leads) {
    const c = leadCode(l); leadBy[c] = (leadBy[c] || 0) + 1
    const s = l.src || 'unknown'; leadSrc[s] = (leadSrc[s] || 0) + 1
    const pg = l.page || l.landing; if (pg) leadPage[pg] = (leadPage[pg] || 0) + 1
  }
  return {
    visitors: vis.size, pageViews: pv, leads: leads.length, actions,
    leadSources: Object.entries(leadSrc).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v),
    leadPages: Object.entries(leadPage).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v).slice(0, 8),
    series: rows,
    countries: Object.entries(countries).map(([code, c]) => ({ code, visitors: c.vis.size, views: c.pv, leads: leadBy[code] || 0 })).sort((a, b) => b.visitors - a.visitors),
    pages: Object.entries(pages).map(([k, p]) => ({ k, visitors: p.vis.size, views: p.pv })).sort((a, b) => b.views - a.views).slice(0, 200),
    sources: sz(sources), engines: sz(engines), referrers: sz(refs).slice(0, 10), devices: sz(devices),
    landing: sz(landing).slice(0, 15), organicLanding: sz(organicLanding).slice(0, 30), organicCountries: sz(organicCountries).slice(0, 10),
    notFound: Object.entries(notFound).map(([k, n]) => ({ k, v: n.v, last: n.last })).sort((a, b) => b.v - a.v).slice(0, 25),
  }
}

export async function getAnalytics({ days = 30, country = '' } = {}, leads = []) {
  const now = Date.now()
  // Whole UTC days, so the chart bars and the headline totals always cover exactly the same events.
  const from = Math.floor(now / DAY) * DAY - (days - 1) * DAY, prevFrom = from - days * DAY
  let all = await readSince(prevFrom)
  if (country) all = all.filter(e => e.c === country)
  const cur = all.filter(e => e.t >= from), prev = all.filter(e => e.t < from)
  const inCur = leads.filter(l => new Date(l.createdAt) >= from && (!country || leadCode(l) === country))
  const inPrev = leads.filter(l => { const t = new Date(l.createdAt); return t >= prevFrom && t < from && (!country || leadCode(l) === country) })
  const a = summarise(cur, inCur, from, now, days)
  const b = summarise(prev, inPrev, prevFrom, from, days)
  const live = new Set(all.filter(e => e.t >= now - 5 * 60 * 1000).map(e => e.v)).size
  const hours = days === 1 ? Array.from({ length: 24 }, (_, h) => ({ label: String(h).padStart(2, '0') + ':00', value: new Set(cur.filter(e => new Date(e.t).getUTCHours() === h).map(e => e.v)).size })) : null
  const unknown = cur.filter(e => e.c === 'ZZ').length
  const quality = { events: cur.length, unknownPct: cur.length ? Math.round((unknown / cur.length) * 100) : 0, entryPct: cur.length ? Math.round((cur.filter(e => e.e).length / cur.length) * 100) : 0 }
  return { live, hours, quality, days, country, first: all.length ? all[0].t : null, last: all.length ? all[all.length - 1].t : null, tracking: all.length > 0, ...a, prev: { visitors: b.visitors, pageViews: b.pageViews, leads: b.leads, actions: b.actions, series: b.series, pages: b.pages.slice(0, 100).map(p => ({ k: p.k, visitors: p.visitors, views: p.views })), devices: b.devices } }
}
