'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Icon from './Icon'
import { api } from './admin/ui'
import Dashboard from './admin/Dashboard'
import Enquiries from './admin/Enquiries'
import Applications from './admin/Applications'
import Blog from './admin/Blog'
import Seo from './admin/Seo'
import Analytics from './admin/Analytics'
import Collection from './admin/Collection'
import Settings from './admin/Settings'
import Media from './admin/Media'
import System from './admin/System'

const NAV = [
  [null, [['dashboard', 'Dashboard', 'trend']]],
  ['Content', [['posts', 'Blog posts', 'file'], ['programs', 'Programs', 'book'], ['faqs', 'FAQs', 'help'], ['reviews', 'Reviews', 'star-o'], ['reels', 'Instagram reels', 'video'], ['products', 'Shop products', 'book']]],
  ['CRM', [['leads', 'Enquiries', 'inbox'], ['jobs', 'Job openings', 'target'], ['applications', 'Job applications', 'users']]],
  ['Website', [['analytics', 'Analytics', 'globe'], ['seo', 'SEO center', 'target'], ['media', 'Media library', 'image'], ['system', 'Backups & system', 'database'], ['settings', 'Settings', 'settings']]],
]
const TITLES = { dashboard: ['Dashboard', 'Enquiries, content and search performance at a glance.'], leads: ['Enquiries', 'Everyone who filled in the website form. Click a row for details and follow-up.'],
  applications: ['Job applications', 'People who applied on the Careers page. Click a row to review their resume.'],
  media: ['Media library', 'Every image and PDF uploaded to the website.'],
  system: ['Backups & system', 'Download or restore your data, check site health and review activity.'],
  analytics: ['Analytics', 'Who visits your website, from which countries and how they found you.'],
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
      const [leads, applications, posts, programs, settings, analytics] = await Promise.all([api('/api/admin/leads'), api('/api/admin/applications'), api('/api/admin/posts'), api('/api/admin/programs'), api('/api/admin/settings'), api('/api/admin/analytics?days=30').catch(() => null)])
      setData({ leads, applications, posts, programs, settings, analytics }); setErr('')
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
  const newApps = data ? data.applications.filter(a => (a.status || 'new') === 'new').length : 0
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
                <button key={k} className={tab === k ? 'on' : ''} onClick={() => go(k)}><Icon name={ic} size={18} /> {l}{k === 'leads' && newCount > 0 && <em>{newCount}</em>}{k === 'applications' && newApps > 0 && <em>{newApps}</em>}</button>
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
          : tab === 'analytics' ? <Analytics leads={data.leads} />
          : tab === 'leads' ? <Enquiries leads={data.leads} reload={load} />
          : tab === 'applications' ? <Applications items={data.applications} reload={load} />
          : tab === 'posts' ? <Blog posts={data.posts} settings={data.settings} siteUrl={siteUrl} reload={load} analytics={data.analytics} preset={preset} clearPreset={() => setPreset(null)} />
          : tab === 'seo' ? <Seo {...data} staticPages={staticPages} locations={locations} siteUrl={siteUrl} seoFields={seoFields} reloadSettings={load} goto={go} startDraft={d => { setPreset(d); go('posts') }} />
          : tab === 'media' ? <Media />
          : tab === 'system' ? <System />
          : tab === 'settings' ? <Settings fields={generalFields} title="Website settings" onSaved={load} />
          : schemas[tab] ? <Collection key={tab} name={tab} schema={schemas[tab]} /> : <p>Not found.</p>
        )}
      </section>
    </div>
  )
}
