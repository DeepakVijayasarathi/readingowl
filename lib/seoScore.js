// Pure helpers shared by the admin UI (client) and server. No imports, no I/O.
export const plain = t => String(t || '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#*_`>-]/g, ' ').replace(/\s+/g, ' ').trim()
export const words = t => { const p = plain(t); return p ? p.split(' ').length : 0 }
export const readMins = t => Math.max(1, Math.round(words(t) / 200))
const norm = s => String(s || '').toLowerCase()

export function keywordStats(content, kw) {
  const k = norm(kw).trim()
  if (!k) return { count: 0, density: 0 }
  const text = norm(plain(content))
  let count = 0, i = -1
  while ((i = text.indexOf(k, i + 1)) !== -1) count++
  const w = words(content)
  return { count, density: w ? (count * k.split(' ').length / w) * 100 : 0 }
}

function avgSentence(content) {
  const s = plain(content).split(/[.!?]+\s/).filter(x => x.trim())
  return s.length ? words(content) / s.length : 0
}

// level: 'good' | 'warn' | 'bad'. weight drives the 0-100 score.
// suffix: text the site appends to every <title> (e.g. " | The Reading Owl"), counted toward the 60-char limit.
export function scorePost(p, suffix = '') {
  const raw = p.seoTitle || p.title || ''
  const title = raw ? raw + suffix : ''
  const desc = p.seoDescription || p.excerpt || ''
  const content = [p.content, p.contentAppendix].filter(Boolean).join('\n\n')
  const kw = norm(p.focusKeyword).trim()
  const wc = words(content)
  const h2 = (content.match(/^## /gm) || []).length
  const links = (content.match(/\]\((https?:\/\/|\/)/g) || []).length
  const internal = (content.match(/\]\(\//g) || []).length
  const first = norm(plain(content).split(' ').slice(0, 100).join(' '))
  const ks = keywordStats(content, kw)
  const c = []
  const add = (level, label, tip, w = 1) => c.push({ level, label, tip, w })

  add(title.length >= 30 && title.length <= 60 ? 'good' : title.length ? 'warn' : 'bad', `Title length ${title.length}`, `Aim for 30–60 characters including the “${suffix.trim()}” the site adds, so Google does not cut it off.`, 2)
  add(desc.length >= 90 && desc.length <= 160 ? 'good' : desc.length ? 'warn' : 'bad', `Meta description ${desc.length}`, 'Aim for 90–160 characters. It is your ad copy in search results.', 2)
  add(kw ? 'good' : 'bad', kw ? 'Focus keyword set' : 'No focus keyword', 'Pick the one phrase parents would search for.', 2)
  if (kw) {
    add(norm(title).includes(kw) ? 'good' : 'bad', 'Keyword in SEO title', 'Put the focus keyword near the start of the title.', 2)
    add(norm(desc).includes(kw) ? 'good' : 'warn', 'Keyword in meta description', 'Mention the keyword once, naturally.')
    add(norm(p.slug).replace(/-/g, ' ').includes(kw) ? 'good' : 'warn', 'Keyword in URL', 'Short URLs containing the keyword rank better.')
    add(first.includes(kw) ? 'good' : 'warn', 'Keyword in first 100 words', 'Introduce the topic early.')
    add(ks.density >= 0.4 && ks.density <= 2.5 ? 'good' : ks.count ? 'warn' : 'bad', `Keyword density ${ks.density.toFixed(1)}% (${ks.count}×)`, 'Use it naturally, about 0.5–2.5%. Do not stuff.')
  }
  add(wc >= 600 ? 'good' : wc >= 300 ? 'warn' : 'bad', `${wc} words`, 'Posts of 600+ words usually cover a topic well enough to rank.', 2)
  add(h2 >= 2 ? 'good' : h2 ? 'warn' : 'bad', `${h2} sub-heading${h2 === 1 ? '' : 's'} (##)`, 'Break the article into sections with ## headings.')
  add(internal >= 1 ? 'good' : 'warn', `${internal} internal link${internal === 1 ? '' : 's'}`, 'Link to your classes or another post, e.g. [our classes](/classes).')
  add(links - internal >= 1 ? 'good' : 'warn', `${links - internal} external link${links - internal === 1 ? '' : 's'}`, 'One trustworthy outbound link builds credibility.', 0.5)
  add(p.coverImage ? 'good' : 'warn', p.coverImage ? 'Cover image set' : 'No cover image', 'Needed for social sharing previews and Google Discover.')
  const asl = avgSentence(content)
  add(asl && asl <= 20 ? 'good' : asl ? 'warn' : 'bad', `Avg sentence ${asl.toFixed(0)} words`, 'Short sentences read better for parents. Keep under 20.', 0.5)
  add(String(p.slug || '').length <= 60 ? 'good' : 'warn', 'URL length', 'Keep slugs under 60 characters.', 0.5)

  const total = c.reduce((a, x) => a + x.w, 0)
  const got = c.reduce((a, x) => a + x.w * (x.level === 'good' ? 1 : x.level === 'warn' ? 0.5 : 0), 0)
  return { score: Math.round((got / total) * 100), checks: c, wc }
}

export const grade = s => (s >= 80 ? 'good' : s >= 55 ? 'warn' : 'bad')

// Generic page audit for title/description only (programs, locations, home).
export function scoreMeta({ title, description }) {
  const issues = []
  if (!title) issues.push('Missing title'); else if (title.length < 30) issues.push('Title too short'); else if (title.length > 60) issues.push('Title too long')
  if (!description) issues.push('Missing description'); else if (description.length < 90) issues.push('Description too short'); else if (description.length > 160) issues.push('Description too long')
  return issues
}
