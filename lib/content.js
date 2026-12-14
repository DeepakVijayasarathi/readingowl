import React from 'react'
import Link from 'next/link'
import { slugify } from './slug'

// Inline: [text](url) links and **bold**. Only http(s) and site-relative URLs are linked.
function inline(text, key = '') {
  const out = []; const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g
  let last = 0, m, n = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[3]) out.push(<strong key={key + n++}>{m[3]}</strong>)
    else if (/^\//.test(m[2])) out.push(<Link key={key + n++} href={m[2]}>{m[1]}</Link>)
    else if (/^https?:\/\//.test(m[2])) out.push(<a key={key + n++} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>)
    else out.push(m[0])
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function headings(text) {
  return String(text || '').replace(/\r/g, '').split('\n').filter(l => l.startsWith('## ')).map(l => ({ title: l.slice(3), id: slugify(l.slice(3)) }))
}

export function articleFaqs(text) {
  return String(text || '').replace(/\r/g, '').split(/\n(?=### )/).map(part => {
    const lines = part.split('\n').filter(Boolean)
    if (!lines[0]?.startsWith('### ') || !lines[1]) return null
    const question = lines[0].slice(4).trim()
    if (!question.endsWith('?')) return null
    return { question, answer: lines.slice(1).join(' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '').trim() }
  }).filter(Boolean)
}

// Minimal, safe renderer: "## h2", "### h3", "- list", blank line = paragraph.
export function Content({ text }) {
  const blocks = String(text || '').replace(/\r/g, '').split(/\n{2,}/)
  return blocks.map((b, i) => {
    const lines = b.split('\n').filter(Boolean)
    if (!lines.length) return null
    if (lines[0].startsWith('### ')) return <React.Fragment key={i}><h3>{lines[0].slice(4)}</h3>{lines.length > 1 && <p>{inline(lines.slice(1).join(' '), `h3${i}`)}</p>}</React.Fragment>
    if (lines[0].startsWith('## ')) return <h2 key={i} id={slugify(lines[0].slice(3))}>{lines[0].slice(3)}</h2>
    if (lines.every(l => l.startsWith('- '))) return <ul key={i}>{lines.map((l, j) => <li key={j}>{inline(l.slice(2), `l${i}${j}`)}</li>)}</ul>
    return <p key={i}>{inline(lines.join(' '), `p${i}`)}</p>
  })
}
