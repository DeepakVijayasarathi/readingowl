'use client'
import { useState } from 'react'
import Brand from './Brand'
import { api, day, Drawer } from './ui'

const BLANK = { name: '', phone: '', childAge: '', intent: '', country: '', message: '', wantsCall: false, followUp: '' }
const WHEN = [['Automatic', null], ['Today', 0], ['Tomorrow', 1], ['In 3 days', 3], ['Next week', 7]]

export default function AddWhatsApp({ reload }) {
  const [open, setOpen] = useState(false)
  const [f, setF] = useState(BLANK)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = k => e => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  async function save(e) {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await api('/api/admin/whatsapp-lead', 'POST', f); setF(BLANK); setOpen(false); await reload() } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <>
      <button type="button" className="wa-add" onClick={() => { setErr(''); setOpen(true) }}><Brand name="whatsapp" size={17} /> Add WhatsApp lead</button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Add WhatsApp lead">
        <form className="wa-form" onSubmit={save}>
          <label>Parent name<input value={f.name} onChange={set('name')} required maxLength={100} autoFocus /></label>
          <label>WhatsApp number<input type="tel" value={f.phone} onChange={set('phone')} required maxLength={30} placeholder="+91 98765 43210" /></label>
          <label>Child age<input value={f.childAge} onChange={set('childAge')} maxLength={30} /></label>
          <label>Program<select value={f.intent} onChange={set('intent')}><option value="">Not told yet</option><option value="phonics">Phonics</option><option value="grammar">Grammar</option><option value="phonics_and_grammar">Phonics and grammar</option></select></label>
          <label className="wide">Country<input value={f.country} onChange={set('country')} maxLength={60} /></label>
          <label className="wide">What they asked<textarea rows={3} value={f.message} onChange={set('message')} maxLength={1000} /></label>
          <fieldset className="wide"><legend>Follow up</legend>{WHEN.map(([label, n]) => { const v = n === null ? '' : day(Date.now() + n * 864e5); return <button type="button" key={label} aria-pressed={f.followUp === v} onClick={() => setF({ ...f, followUp: v })}>{label}</button> })}</fieldset>
          <label className="wide check"><input type="checkbox" checked={f.wantsCall} onChange={set('wantsCall')} /> They want a call within 24 hours</label>
          {err && <p className="err wide" role="alert">{err}</p>}
          <button type="submit" className="btn wide" disabled={busy}>{busy ? 'Saving…' : 'Save lead'}</button>
        </form>
      </Drawer>
    </>
  )
}
