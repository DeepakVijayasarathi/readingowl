'use client'
import { useRef, useState } from 'react'
import Icon from './Icon'

const OPTIONS = [
  { id: 'l1', label: 'Just starting out', sub: 'Does not know all the letter sounds yet, or cannot read simple words like "cat" or "sit".', slug: 'alphabet-adventure', level: 'Level 1: Alphabet Adventure' },
  { id: 'l2', label: 'Reads simple words', sub: 'Knows the letter sounds and reads simple words and sentences, like "Sam sat in the mud".', slug: 'reading-rangers', level: 'Level 2: Reading Rangers' },
  { id: 'l3', label: 'Reads short stories', sub: 'Reads short stories but struggles with longer words and spelling patterns, like "match", "fridge" or "giraffe".', slug: 'book-buddies', level: 'Level 3: Book Buddies' },
]

export default function LevelQuiz({ waBase, source = 'assessment' }) {
  const [sel, setSel] = useState(null)
  const group = useRef(null)
  const o = OPTIONS.find(x => x.id === sel)
  const msg = o ? encodeURIComponent(`Hi Reading Owl! I would like to book a demo class. My child seems to be at ${o.level}.`) : ''
  const choose = id => {
    setSel(id)
    const body = JSON.stringify({ p: location.pathname, a: `quiz_${id}`, q: source })
    if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))
    else fetch('/api/track', { method: 'POST', body, keepalive: true }).catch(() => {})
  }
  // Arrow keys move between the radio options, as screen-reader users expect.
  const arrow = e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const i = OPTIONS.findIndex(x => x.id === (sel || OPTIONS[0].id))
    const next = OPTIONS[(i + step + OPTIONS.length) % OPTIONS.length]
    choose(next.id)
    group.current?.querySelector(`[data-id="${next.id}"]`)?.focus()
  }
  return (
    <div className="quiz">
      <p className="quiz-q">Where is your child with reading right now?</p>
      <div className="quiz-opts" role="radiogroup" aria-label="Your child's reading level" ref={group} onKeyDown={arrow}>
        {OPTIONS.map((x, i) => (
          <button key={x.id} data-id={x.id} type="button" role="radio" tabIndex={sel === x.id || (!sel && i === 0) ? 0 : -1} aria-checked={sel === x.id} className={`quiz-opt ${sel === x.id ? 'on' : ''}`} onClick={() => choose(x.id)}>
            <span className="quiz-dot" aria-hidden="true">{sel === x.id && <Icon name="check" size={14} />}</span>
            <span><b>{x.label}</b><small>{x.sub}</small></span>
          </button>
        ))}
      </div>
      {o && (
        <div className="quiz-res" aria-live="polite">
          <div><span className="tag">Suggested start</span><h3>{o.level}</h3>
            <p>This is a guide. The teacher will confirm the best level in your demo.</p></div>
          <div className="quiz-btns">
            <a className="btn" href={`${waBase}?text=${msg}`} target="_blank" rel="noreferrer"><Icon name="calendar" size={19} /> Book a demo</a>
            <a className="link" href={`/classes/${o.slug}`}>See what is in this level <Icon name="arrow" size={16} /></a>
          </div>
        </div>
      )}
    </div>
  )
}
