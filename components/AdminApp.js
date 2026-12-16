'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Icon from './Icon'
import Brand from './admin/Brand'
import { api } from './admin/ui'
import Dashboard from './admin/Dashboard'
import Enquiries from './admin/Enquiries'
import Automation from './admin/Automation'
import Ads from './admin/Ads'
import Blog from './admin/Blog'
import Seo from './admin/Seo'
import Analytics from './admin/Analytics'
import Collection from './admin/Collection'
import Settings from './admin/Settings'

const NAV = [
  [null, [['dashboard', 'Dashboard', 'trend']]],
  ['Marketing', [['automation', 'Lead dashboard', 'sparkles'], ['queue', 'Today’s queue', 'clock'], ['followups', 'Follow-ups', 'calendar'], ['pipeline', 'Pipeline', 'trend'], ['leads', 'All enquiries', 'inbox'], ['integrations', 'Integrations', 'external'], ['rules', 'Scoring rules', 'target'], ['ads', 'Ads strategy', 'trend']]],
  ['Analytics', [['analytics', 'Overview', 'globe'], ['an-sources', 'Sources', 'external'], ['an-countries', 'Countries', 'pin'], ['an-pages', 'Pages', 'file'], ['an-health', 'Health', 'shield']]],
  ['Website', [['seo', 'SEO center', 'target'], ['settings', 'Settings', 'settings']]],
  ['Content', [['posts', 'Blog posts', 'file'], ['programs', 'Programs', 'book'], ['faqs', 'FAQs', 'help'], ['reviews', 'Reviews', 'star-o'], ['reels', 'Instagram reels', 'video'], ['products', 'Shop products', 'file']]],
]
const AUTOMATION = ['automation', 'queue', 'followups', 'pipeline', 'integrations', 'rules']
const TITLES = { ads: ['Ads strategy', 'What to spend on, what to fix and what to test next.'], queue: ['Today’s queue', 'Who to contact now, hottest first.'], followups: ['Follow-ups', 'Who to message again, and when.'], pipeline: ['Pipeline', 'Every enquiry by stage.'], integrations: ['Integrations', 'Where leads come from and where they go.'], rules: ['Scoring rules', 'How each lead gets its score.'], automation: ['Lead automation', 'Every new lead is scored, scheduled and queued for follow-up.'], dashboard: ['Dashboard', 'Enquiries, content and search performance at a glance.'], leads: ['Enquiries', 'Everyone who filled in the website form. Click a row for details and follow-up.'],
  analytics: ['Analytics', 'Who visits your website, from which countries and how they found you.'],
  'an-sources': ['Traffic sources', 'How visitors found you and which sources bring enquiries.'],
  'an-countries': ['Countries', 'Where your visitors and enquiries come from.'],
  'an-pages': ['Pages', 'Which pages parents visit and which ones bring enquiries.'],
  'an-health': ['Site health', 'Missing pages and how far to trust the numbers.'],
  posts: ['Blog', 'Write, score and publish articles.'], seo: ['SEO center', 'Audit every page, fix issues and manage search tools.'], settings: ['Settings', 'Homepage text, contact details and social links.'] }

export default function AdminApp({ schemas, settingsFields, siteUrl, staticPages, locations }) {
  const router = useRouter()
  const [tab, setTab] = useState('dashboard')
  const [data, setData] = useState(null)
  const [err, setErr] = useState('')
  const [navOpen, setNavOpen] = useState(false)
  const [preset, setPreset] = useState(null)

  const load = useCallback(async () => {
    try {
      const [leads, posts, programs, settings, analytics] = await Promise.all([api('/api/admin/leads'), api('/api/admin/posts'), api('/api/admin/programs'), api('/api/admin/settings'), api('/api/admin/analytics?days=30').catch(() => null)])
      setData({ leads, posts, programs, settings, analytics }); setErr('')
    } catch (e) { setErr(e.message) }
  }, [])
  useEffect(() => { load() }, [load])
  useEffect(() => { const h = location.hash.slice(1); if (h) setTab(h) }, [])
  const go = useCallback(t => { setTab(t); setNavOpen(false); history.replaceState(null, '', '#' + t); window.scrollTo(0, 0) }, [])

  const seoStart = settingsFields.findIndex(f => f.g && f.g.startsWith('SEO'))
  const seoFields = useMemo(() => settingsFields.slice(seoStart), [settingsFields, seoStart])
  const generalFields = useMemo(() => settingsFields.slice(0, seoStart), [settingsFields, seoStart])
  async function logout() { await api('/api/admin/logout', 'POST'); router.push('/admin/login') }

  const newCount = data ? data.leads.filter(l => (l.status || 'new') === 'new').length : 0
  const [title, sub] = TITLES[tab] || [schemas[tab]?.label || 'Admin', '']
  const wait = !data && !err

  return (
    <div className="adm">
      <aside className={navOpen ? 'open' : ''}>
        <div className="brand"><img src="/logo/reading-owl-orange.png" alt="" height="40" /><b>Reading Owl</b><button className="burger" onClick={() => setNavOpen(!navOpen)} aria-label="Menu" aria-expanded={navOpen}><Icon name="menu" size={22} /></button></div>
        <nav>
          {NAV.map(([group, items], gi) => (
            <div key={gi} className="grp-nav">
              {group && <span>{group}</span>}
              {items.map(([k, l, ic]) => (
                <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}>{k === 'seo' ? <Brand name="seo" size={18} /> : <Icon name={ic} size={18} />} {l}{k === 'leads' && newCount > 0 && <em>{newCount}</em>}</button>
              ))}
            </div>
          ))}
        </nav>
        <div className="foot"><a href="/" target="_blank" rel="noreferrer">View site <Icon name="external" size={15} /></a><button onClick={logout}><Icon name="logout" size={18} /> Sign out</button></div>
      </aside>
      <section className="adm-main">
        <header className="topbar"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><button className="btn small ghost" onClick={load}>Refresh</button></header>
        {err && <p className="err">{err}</p>}
        {wait ? <p>Loading…</p> : data && (
          tab === 'dashboard' ? <Dashboard {...data} goto={go} />
          : tab === 'analytics' || tab.startsWith('an-') ? <Analytics leads={data.leads} view={tab === 'analytics' ? 'overview' : tab.slice(3)} />
          : AUTOMATION.includes(tab) ? <Automation view={tab} goto={go} leads={data.leads} reload={load} />
          : tab === 'ads' ? <Ads leads={data.leads} />
          : tab === 'leads' ? <Enquiries leads={data.leads} reload={load} />
          : tab === 'posts' ? <Blog posts={data.posts} settings={data.settings} siteUrl={siteUrl} reload={load} analytics={data.analytics} preset={preset} clearPreset={() => setPreset(null)} />
          : tab === 'seo' ? <Seo {...data} staticPages={staticPages} locations={locations} siteUrl={siteUrl} seoFields={seoFields} reloadSettings={load} goto={go} startDraft={d => { setPreset(d); go('posts') }} />
          : tab === 'settings' ? <Settings fields={generalFields} title="Website settings" onSaved={load} />
          : schemas[tab] ? <Collection key={tab} name={tab} schema={schemas[tab]} /> : <p>Not found.</p>
        )}
      </section>
    </div>
  )
}
