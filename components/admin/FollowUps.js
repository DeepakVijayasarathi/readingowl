'use client'
import Icon from '../Icon'
import { day, fmt, Empty, Pill } from './ui'
import { STATUS_TONE, scoreOf } from './Enquiries'
import AddWhatsApp from './AddWhatsApp'

const inDays = n => day(Date.now() + n * 864e5)

// A ready message for each stage. It opens in WhatsApp, where it can still be edited before sending.
function message(l) {
  const hi = `Hi ${String(l.name || '').trim().split(/\s+/)[0]}, this is Reading Owl.`
  if (l.status === 'demo booked') return `${hi} Following up about the demo class. Is the time still convenient, and do you have any questions?`
  if (l.status === 'contacted') return `${hi} Just following up. Would you like to book a demo class for your child? Tell me a time that suits you.`
  if (!l.childAge || !l.intent) return `${hi} Thanks for your message. Could you tell me your child's age and whether you are looking for phonics or grammar?`
  return `${hi} Thanks for your enquiry. Would you like to book a demo class for your child?`
}

export default function FollowUps({ leads, next, busy, reload, onOpen, onAdvance, onSchedule }) {
  const today = day(new Date())
  const open = leads.filter(l => !['enrolled', 'lost'].includes(l.status)).map(scoreOf)
    .sort((a, b) => String(a.followUp || '9').localeCompare(String(b.followUp || '9')) || b.score - a.score)
  const groups = [
    ['late', 'Overdue', open.filter(l => l.followUp && l.followUp < today)],
    ['today', 'Today', open.filter(l => l.followUp === today)],
    ['soon', 'Coming up', open.filter(l => l.followUp > today)],
    ['none', 'No date set', open.filter(l => !l.followUp)],
  ]

  return (
    <div className="fu">
      <div className="fu-bar">
        <div>{groups.slice(0, 3).map(([k, label, rows]) => <span key={k} className={k}><b>{rows.length}</b>{label}</span>)}</div>
        <AddWhatsApp reload={reload} />
      </div>
      {!open.length && <Empty>No open leads to follow up.</Empty>}
      {groups.filter(g => g[2].length).map(([k, label, rows]) => (
        <section key={k} className={k}>
          <h2>{label} <span>{rows.length}</span></h2>
          <ul>{rows.map(l => {
            const digits = String(l.phone || '').replace(/\D/g, ''), status = l.status || 'new'
            return (
              <li key={l.id}>
                <div className="fu-who">
                  <button type="button" onClick={() => onOpen(l.id)}>{l.name}</button>
                  <small><Pill tone={STATUS_TONE[status]}>{status}</Pill>{l.followUp ? fmt(l.followUp) : 'No date'}</small>
                </div>
                <p title={message(l)}>{message(l)}</p>
                <div className="fu-next" role="group" aria-label={`Move ${l.name} to`}>
                  <span>Move to</span>
                  {[['Tomorrow', 1], ['3 days', 3], ['1 week', 7]].map(([t, n]) => <button type="button" key={t} disabled={busy === l.id} aria-pressed={l.followUp === inDays(n)} onClick={() => onSchedule(l, inDays(n))}>{t}</button>)}
                </div>
                <div className="fu-acts">
                  {digits && <a href={`https://wa.me/${digits}?text=${encodeURIComponent(message(l))}`} target="_blank" rel="noreferrer"><Icon name="message" size={16} />Send</a>}
                  <button type="button" disabled={busy === l.id} onClick={() => onAdvance(l)}><Icon name="check" size={16} />{next[status][1]}</button>
                </div>
              </li>
            )
          })}</ul>
        </section>
      ))}
    </div>
  )
}
