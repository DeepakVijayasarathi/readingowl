'use client'
import { useEffect, useState } from 'react'
import Icon from '../Icon'
import Brand from './Brand'
import Queue from './Queue'
import FollowUps from './FollowUps'
import AddWhatsApp from './AddWhatsApp'
import LeadDash from './LeadDash'
import Pipeline from './Pipeline'
import { srcLabel } from './Analytics'
import { api, day, fmt, Card, Drawer, Empty, Pill } from './ui'
import { Detail, scoreOf } from './Enquiries'

// The next step for each stage, and how many days later to follow up again.
const NEXT = { new: ['contacted', 'Mark contacted', 2], contacted: ['demo booked', 'Demo booked', 1], 'demo booked': ['enrolled', 'Enrolled', 0] }
const inDays = n => day(Date.now() + n * 864e5)
const open = l => !['enrolled', 'lost'].includes(l.status)
const ICONS = { ai: 'sparkles', alerts: 'mail' }

const LINKS = [
  ['meta', 'Meta Lead Ads', 'Ad form leads arrive here by themselves.', 'Add META_VERIFY_TOKEN, META_APP_SECRET and META_PAGE_TOKEN.'],
  ['google', 'Google Sheets', 'Every new and updated lead is copied to your sheet.', 'Follow scripts/google-sheet-sync.gs, then add the URL and secret.'],
  ['ai', 'AI replies', 'Draft WhatsApp replies from the lead drawer.', 'Add HETZNER_AI_TOKEN.'],
  ['alerts', 'Instant alerts', 'You are told as soon as a lead arrives.', 'Add SMTP settings or LEAD_WEBHOOK_URL.'],
]

// Mirrors the points in lib/leadScore.js.
const RULES = [['Phone number given', '+25'], ['Child age 3.5 to 12', '+25'], ['Wants a call within 24 hours', '+25'], ['Ready to invest in classes', '+15'], ['Asks about phonics, grammar or a demo', '+10'], ['Email given', '+5'], ['Not ready to invest', '−20'], ['Child younger than 3 or older than 14', '−25']]

export default function Automation({ view, goto, leads, reload }) {
  const [status, setStatus] = useState(null)
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [run, setRun] = useState(null)
  async function simulate() {
    setBusy('demo'); setErr('')
    try { setRun(await api('/api/admin/automation', 'POST')); await reload() } catch (e) { setErr(e.message) }
    setBusy('')
  }
  useEffect(() => { api('/api/admin/automation').then(setStatus).catch(e => setErr(e.message)) }, [])

  async function advance(l) {
    const [next, , days] = NEXT[l.status || 'new']
    setBusy(l.id); setErr('')
    try { await api(`/api/admin/leads/${l.id}`, 'PUT', { status: next, followUp: days ? inDays(days) : '' }); await reload() } catch (e) { setErr(e.message) }
    setBusy('')
  }

  async function schedule(l, followUp) {
    setBusy(l.id); setErr('')
    try { await api(`/api/admin/leads/${l.id}`, 'PUT', { followUp }); await reload() } catch (e) { setErr(e.message) }
    setBusy('')
  }

  const today = day(new Date())
  // Due today or overdue, plus anything new: hottest first, then oldest.
  const queue = leads.filter(l => open(l) && ((l.status || 'new') === 'new' || (l.followUp && l.followUp <= today)))
    .map(scoreOf).sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt))
  const current = leads.find(l => l.id === selected)

  return (
    <div>
      {err && <p className="err" role="alert">{err}</p>}
      {view === 'automation' && <LeadDash leads={leads} queue={queue} status={status} goto={goto} onOpen={setSelected} />}

      {view === 'integrations' && <>
      <div className="la-links">
        {LINKS.map(([k, name, on, off]) => {
          // Demo mode shows every link as connected; the Demo mode banner below says nothing is really sent.
          const up = status?.[k] || status?.demo
          return <div key={k}><header><span className={`la-ico ${k}`}>{k === 'meta' || k === 'google' ? <Brand name={k} size={24} /> : <Icon name={ICONS[k]} size={20} />}</span><b>{name}</b><Pill tone={up ? 'green' : 'amber'}>{!status ? '…' : up ? 'connected' : 'not set up'}</Pill></header><small>{up ? on : off}</small></div>
        })}
      </div>
      {status?.demo && (
        <div className="ai-bar">
          <div><b>Test mode</b><small>See a Meta lead arrive, get scored and join the queue. Nothing leaves this computer.</small></div>
          <button type="button" className="btn small" disabled={busy === 'demo'} onClick={simulate}>{busy === 'demo' ? 'Sending…' : 'Send a test lead'}</button>
          {run && <ol className="la-run" aria-live="polite">
            <li><b>Captured</b> {run.name}, child age {run.childAge}</li>
            <li><b>Scored</b> {run.score}/100, {run.tier}</li>
            <li><b>Scheduled</b> follow-up on {fmt(run.followUp)}</li>
            <li><b>Google Sheet</b> {status.google ? 'skipped for test leads' : 'row would be added (test only)'}</li>
            <li><b>Alert</b> {status.alerts ? 'skipped for test leads' : 'would be sent to you (test only)'}</li>
          </ol>}
        </div>
      )}
      <p className="help">Meta webhook address: <code>{typeof window === 'undefined' ? '' : window.location.origin}/api/meta/leads</code> (Meta needs your live https address, not localhost).</p>
      </>}

      {view === 'rules' && <div className="ru">
        <div className="ru-bands">{[['hot', '70 to 100', 'Follow up today'], ['warm', '45 to 69', 'Follow up tomorrow'], ['cold', 'Below 45', 'Follow up in 3 days']].map(([t, range, when]) => <div key={t} className={t}><span>{t}</span><b>{range}</b><small>{when}</small></div>)}</div>
        <div className="ru-two">{[['Adds points', '+'], ['Takes points away', '−']].map(([head, sign]) => <Card key={sign} title={head}><ul>{RULES.filter(([, p]) => p.startsWith(sign)).map(([w, p]) => <li key={w}><span>{w}</span><b className={sign === '+' ? 'up' : 'down'}>{p}</b></li>)}</ul></Card>)}</div>
        <p className="help">The score is kept between 0 and 100.</p>
      </div>}

      {view === 'followups' && <FollowUps leads={leads} next={NEXT} busy={busy} reload={reload} onOpen={setSelected} onAdvance={advance} onSchedule={schedule} />}

      {view === 'queue' && <div className="wa-top"><AddWhatsApp reload={reload} /></div>}
      {view === 'queue' && <Queue queue={queue} next={NEXT} busy={busy} onOpen={setSelected} onAdvance={advance} />}

      {view === 'pipeline' && <Pipeline leads={leads} onOpen={setSelected} />}

      <Drawer open={!!current} onClose={() => setSelected(null)} title={current?.name || ''}>
        {current && <Detail key={current.id + current.status} lead={current} onSaved={reload} onDeleted={() => { setSelected(null); reload() }} />}
      </Drawer>
    </div>
  )
}
