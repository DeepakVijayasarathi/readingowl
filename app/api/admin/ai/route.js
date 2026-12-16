import { NextResponse } from 'next/server'
import { isAuthed, limited } from '@/lib/auth'
import { list } from '@/lib/db'
import { chat } from '@/lib/ai'

export const dynamic = 'force-dynamic'
const BRAND = 'You write for Reading Owl, which runs live online phonics and grammar classes for young children. Use plain, warm British English. Never invent prices, timings, statistics, testimonials or guarantees.'
const cut = (v, n) => String(v || '').slice(0, n)

const REPLY = {
  first: 'a first reply to their enquiry that invites them to a demo class',
  follow: 'a gentle follow-up, because they have not answered yet, with no pressure',
  demo: 'a message confirming interest in a demo class and asking which day and time suit them',
  fees: 'a reply to a question about fees that does not quote any price, and offers to explain plans after a demo',
}
const LANG = { english: 'English', tamil: 'Tamil', hindi: 'Hindi' }
// Name, phone and email are deliberately never sent to the AI service.
const about = b => `Child age: ${cut(b.childAge, 20) || 'not given'}\nCountry: ${cut(b.country, 60) || 'not given'}\nInterested in: ${cut(b.intent, 60) || 'not given'}\nStage: ${cut(b.status, 20) || 'new'}\nParent's message: ${cut(b.message, 1000) || 'none'}`

const TASKS = {
  draft: b => [`${BRAND} Write a blog article for parents. Use "## " headings, "### " subheadings, "- " lists and **bold** only. No title line. About 700 words.`,
    `Topic: ${cut(b.title, 200)}\nFocus keyword: ${cut(b.keyword, 100) || 'none'}`],
  improve: b => [`${BRAND} Improve the grammar, clarity and flow of this article. Keep its facts, links, headings and length. Return only the article in the same markup.`, String(b.content)],
  faq: b => [`${BRAND} Write a "## Questions parents ask" section with 4 items, each a "### " question ending in ? followed by a short answer. Return only that section.`, `Article title: ${cut(b.title, 200)}\n\n${cut(b.content, 6000)}`],
  titles: b => [`${BRAND} Suggest 5 better article titles of under 60 characters. One per line, no numbering or quotes.`, cut(b.title, 200)],
  seo: b => [`${BRAND} Reply with JSON only, with string keys "focusKeyword", "seoTitle" (max 45 characters, no site name), "seoDescription" (120 to 155 characters) and "excerpt" (one or two sentences).`,
    `Title: ${cut(b.title, 200)}\n\n${cut(b.content, 6000)}`],
  field: b => [`${BRAND} Write the "${cut(b.label, 80)}" text for this item. 1 to 3 short sentences, no heading, no quotes. Use only what you are given.`, cut(b.title, 300)],
  reply: b => [`${BRAND} Write ${REPLY[b.kind] || REPLY.first}. It is for WhatsApp, under 90 words, written in ${LANG[b.lang] || 'English'}. Start with "Hi {name}," exactly, keeping {name} unchanged. Return only the message.`, about(b)],
  summary: b => [`${BRAND} You advise the teacher, not the parent. Reply with exactly three lines: "Need: ...", "Watch out: ..." and "Next step: ...". Be specific and short.`, about(b)],
}
const NEEDS_TITLE = ['draft', 'faq', 'titles', 'seo', 'field']

// Only counts go to the AI, never anyone's details.
async function briefing() {
  const leads = await list('leads'), today = new Date().toISOString().slice(0, 10)
  const count = f => Object.entries(leads.reduce((a, l) => { const k = f(l) || 'unknown'; a[k] = (a[k] || 0) + 1; return a }, {})).map(([k, v]) => `${k} ${v}`).join(', ')
  const due = leads.filter(l => l.followUp && l.followUp <= today && !['enrolled', 'lost'].includes(l.status)).length
  return [`${BRAND} You advise the owner. Give exactly three short priorities for today, one per line starting with "- ". Use only these numbers.`,
    `Total enquiries: ${leads.length}\nBy stage: ${count(l => l.status || 'new')}\nBy score: ${count(l => l.tier)}\nBy interest: ${count(l => l.intent)}\nBy source: ${count(l => l.src)}\nFollow-ups due today or overdue: ${due}`]
}

// Totals by channel only, for the ad plan.
async function adPlan(budget) {
  const since = Date.now() - 30 * 864e5, by = {}
  for (const l of await list('leads')) {
    if (new Date(l.createdAt) < since) continue
    const c = (by[l.src || 'direct'] ||= { leads: 0, hot: 0, enrolled: 0 })
    c.leads++; if (l.tier === 'hot') c.hot++; if (l.status === 'enrolled') c.enrolled++
  }
  const money = Number(budget) > 0 ? `Monthly ad budget: INR ${Math.round(Number(budget))}` : 'Budget not given: suggest percentage splits only.'
  return [`${BRAND} You are a careful performance marketer. Ads must target parents aged 18 or over, never children. Do not quote benchmarks, costs or results you were not given. Plain text only, no markdown symbols. Sections: Budget split; Meta ads (audience, 2 ad texts); Google ads (8 search keywords, 2 ad headlines under 30 characters); 4-week test plan; What to measure. Under 350 words.`,
    `${money}\nLast 30 days by channel:\n${Object.entries(by).map(([k, c]) => `${k}: ${c.leads} enquiries, ${c.hot} hot, ${c.enrolled} enrolled`).join('\n') || 'no enquiries yet'}`]
}

export async function POST(req) {
  if (!(await isAuthed())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (limited('ai', 30, 10 * 60 * 1000)) return NextResponse.json({ error: 'Too many AI requests. Try again in a few minutes.' }, { status: 429 })
  const body = await req.json().catch(() => ({}))
  if (!['brief', 'ads'].includes(body.task) && !Object.hasOwn(TASKS, body.task)) return NextResponse.json({ error: 'Unknown task' }, { status: 400 })
  if (NEEDS_TITLE.includes(body.task) && !String(body.title || '').trim()) return NextResponse.json({ error: 'Add a title first.' }, { status: 400 })
  if (body.task === 'improve') {
    const n = String(body.content || '').trim().length
    if (!n) return NextResponse.json({ error: 'Write something first.' }, { status: 400 })
    // Refuse rather than cut: the result replaces the whole article.
    if (n > 12000) return NextResponse.json({ error: 'This article is too long to improve in one go.' }, { status: 400 })
  }
  try {
    const text = await chat(...(body.task === 'brief' ? await briefing() : body.task === 'ads' ? await adPlan(body.budget) : TASKS[body.task](body)))
    if (body.task !== 'seo') return NextResponse.json({ text })
    const j = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))
    return NextResponse.json({ fields: Object.fromEntries(['focusKeyword', 'seoTitle', 'seoDescription', 'excerpt'].filter(k => typeof j[k] === 'string').map(k => [k, j[k]])) })
  } catch (e) {
    return NextResponse.json({ error: e instanceof SyntaxError ? 'The AI answer was not readable. Please try again.' : e.message }, { status: 502 })
  }
}
