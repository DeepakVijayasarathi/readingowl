'use client'
import { useState } from 'react'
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

export default function PlansView({ plans, rates, markets, initial, demo }) {
  const [code, setCode] = useState(initial)
  const m = markets.find(x => x.code === code) || markets[0]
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
              <h3>{p.name}</h3>
              <div className="pl-price"><b>{m.cur !== 'INR' && rates[m.cur] ? '≈ ' : ''}{price}</b>{per && <small> / {per === 'monthly' ? 'month' : per}</small>}</div>
              <ul>
                {p.sessionsIncluded > 0 && <li><Icon name="check" size={16} /> {p.sessionsIncluded} one-to-one live classes</li>}
                {p.billingType && <li><Icon name="check" size={16} /> {p.billingType === 'Subscription' ? 'Monthly subscription' : p.billingType}</li>}
                <li><Icon name="check" size={16} /> Online, from phone, tablet or laptop</li>
              </ul>
              <a className="btn" href={demo}><Icon name="calendar" size={18} /> Book a demo</a>
            </article>
          )
        })}
      </div>
      <p className="pl-note">
        {m.cur === 'INR' ? 'Prices are in Indian rupees.' : `Prices shown in ${m.cur} are approximate, converted from Indian rupees at today's exchange rate. The final amount is confirmed when you enrol.`}
      </p>
    </>
  )
}
