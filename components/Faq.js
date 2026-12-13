'use client'
import { useState } from 'react'

export default function Faq({ items }) {
  const [open, setOpen] = useState(0)
  return items.map((f, i) => (
    <div key={f.id} className={`faq ${open === i ? 'open' : ''}`}>
      <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{f.question}<span>{open === i ? '−' : '+'}</span></button>
      {open === i && <p>{f.answer}</p>}
    </div>
  ))
}
