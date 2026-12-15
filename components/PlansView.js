'use client'
import { useState, useEffect, useRef } from 'react'
import Icon from '@/components/Icon'
import Flag from '@/components/Flag'

function money(inr, m, rates) {
  const rate = rates[m.cur]
  if (!rate) return null
  const v = m.cur === 'INR' ? inr : inr * rate
  // converted prices are rounded to the nearest whole unit
  const amt = Math.round(v)
  return new Intl.NumberFormat(m.locale, { style: 'currency', currency: m.cur, maximumFractionDigits: 0 }).format(amt)
}

function Popup({ plan, onClose, onApply, fmt }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const input = useRef(null)
  useEffect(() => {
    input.current?.focus()
    const k = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [])
  async function check(e) {
    e.preventDefault(); if (!code.trim() || busy) return
    setBusy(true); setRes(null)
    try {
      const r = await fetch('/api/discount', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, planId: plan.id }) })
      setRes(await r.json())
    } catch { setRes({ valid: false, message: 'Something went wrong. Please try again.' }) }
    setBusy(false)
  }
  return (
    <div className="dc-back" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="dc-box" role="dialog" aria-modal="true" aria-labelledby="dc-t">
        <button type="button" className="dc-x" onClick={onClose} aria-label="Close"><Icon name="x" size={22} /></button>
        <span className="dc-ico"><Icon name="sparkles" size={26} /></span>
        <h3 id="dc-t">Have a discount code?</h3>
        <p className="dc-sub">For <b>{plan.name}</b>. Enter your code to see your price.</p>
        <form onSubmit={check} className="dc-form">
          <input ref={input} value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Enter code" aria-label="Discount code" autoComplete="off" maxLength={40} />
          <button className="btn" disabled={busy || !code.trim()}>{busy ? 'Checking...' : 'Apply'}</button>
        </form>
        {res && !res.valid && <p className="dc-msg bad" role="alert">{res.message || 'That code is not valid.'}</p>}
        {res && res.valid && (
          <div className="dc-ok" role="status">
            <b><Icon name="check" size={16} /> Code {res.code} applied</b>
            <div className="dc-rows">
              <span>Price</span><span>{fmt(res.originalPrice)}</span>
              <span>Discount{res.percentOff ? ` (${res.percentOff}%)` : ''}</span><span>- {fmt(res.discountAmount)}</span>
              <span className="tot">You pay</span><span className="tot">{fmt(res.finalPrice)}</span>
            </div>
            <button type="button" className="btn" onClick={() => onApply(plan.id, res)}>Use this price</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function PlansView({ plans, rates, markets, initial, demo }) {
  const [code, setCode] = useState(initial)
  const m = markets.find(x => x.code === code) || markets[0]
  const [popup, setPopup] = useState(null)
  const [applied, setApplied] = useState({})
  const fmt = v => money(Number(v), m, rates) || money(Number(v), markets[0], rates)
  return (
    <>
      <div className="pl-markets" role="tablist" aria-label="Choose your country">
        {markets.map(x => (
          <button key={x.code} type="button" role="tab" aria-selected={x.code === code} className={x.code === code ? 'on' : ''} onClick={() => setCode(x.code)}>
            <Flag code={x.code.toLowerCase()} size={20} /> {x.name}
          </button>
        ))}
      </div>
      <div className="pl-grid">
        {plans.map(p => {
          const price = money(Number(p.price), m, rates) || money(Number(p.price), markets[0], rates)
          const per = (p.billingCycle || '').toLowerCase()
          return (
            <article key={p.id} className="pl-card">
              <span className="pl-course">{p.courseName ? p.courseName.charAt(0).toUpperCase() + p.courseName.slice(1) : 'Course'}</span>
              <h2 className="pl-name">{p.name}</h2>
              {applied[p.id] ? (
                <div className="pl-price">
                  <s className="pl-old">{price}</s>
                  <b>{m.cur !== 'INR' && rates[m.cur] ? '≈ ' : ''}{fmt(applied[p.id].finalPrice)}</b>{per && <small> / {per === 'monthly' ? 'month' : per}</small>}
                  <span className="pl-code"><Icon name="check" size={14} /> {applied[p.id].code} applied</span>
                </div>
              ) : (
                <div className="pl-price"><b>{m.cur !== 'INR' && rates[m.cur] ? '≈ ' : ''}{price}</b>{per && <small> / {per === 'monthly' ? 'month' : per}</small>}</div>
              )}
              <ul>
                {p.sessionsIncluded > 0 && <li><Icon name="check" size={16} /> {p.sessionsIncluded} live classes</li>}
                {p.billingType && <li><Icon name="check" size={16} /> {p.billingType === 'Subscription' ? 'Monthly subscription' : p.billingType}</li>}
                <li><Icon name="check" size={16} /> Online, from phone, tablet or laptop</li>
              </ul>
              <button type="button" className="pl-dc" onClick={() => setPopup(p)}>{applied[p.id] ? 'Change discount code' : 'Have a discount code?'}</button>
              <a className="btn" href={demo}><Icon name="calendar" size={18} /> Book a demo</a>
            </article>
          )
        })}
      </div>
      {popup && <Popup plan={popup} fmt={fmt} onClose={() => setPopup(null)} onApply={(id, r) => { setApplied(a => ({ ...a, [id]: r })); setPopup(null) }} />}
      <p className="pl-note">
        {m.cur === 'INR' ? 'Prices are in Indian rupees.' : `Prices shown in ${m.cur} are approximate, converted from Indian rupees at today's exchange rate. The final amount is confirmed when you enrol.`}
      </p>
    </>
  )
}
