// Curated long-tail keyword ideas for an online phonics school. These are IDEAS, not search-volume data:
// long, specific phrases are easier to rank for than "phonics". Check demand in Google Search Console.
export const KEYWORDS = [
  // Parents ready to book (money pages)
  { kw: 'online phonics classes for kids', g: 'Ready to book', note: 'Core service page / home page' },
  { kw: 'online phonics classes for 4 year olds', g: 'Ready to book', note: 'Age-specific landing page or post' },
  { kw: 'online phonics classes for 5 year olds', g: 'Ready to book', note: 'Age-specific landing page or post' },
  { kw: 'phonics classes for 3 year old', g: 'Ready to book', note: 'You start from 3.5 years' },
  { kw: 'one to one phonics classes online', g: 'Ready to book', note: 'Your main difference: 1:1 teaching' },
  { kw: 'online phonics tutor for kids', g: 'Ready to book', note: '“Tutor” is a common search word' },
  { kw: 'best online phonics classes for kids', g: 'Ready to book', note: 'Comparison-style post' },
  { kw: 'phonics demo class', g: 'Ready to book', note: 'Supports /book-demo' },
  { kw: 'free phonics assessment for kids', g: 'Ready to book', note: 'Interactive starting-level check' },
  { kw: 'online reading classes for kids', g: 'Ready to book', note: 'Wider term than phonics' },
  { kw: 'phonics classes for beginners', g: 'Ready to book', note: 'First-time parents' },
  // Country pages
  { kw: 'online phonics classes in India', g: 'By country', note: 'Country page', loc: 'india' },
  { kw: 'online phonics classes in Singapore', g: 'By country', note: 'Country page', loc: 'singapore' },
  { kw: 'online phonics classes in Australia', g: 'By country', note: 'Country page', loc: 'australia' },
  { kw: 'online phonics classes in Dubai', g: 'By country', note: 'Country page', loc: 'dubai' },
  { kw: 'online phonics classes in USA', g: 'By country', note: 'Country page', loc: 'usa' },
  { kw: 'online phonics classes in UK', g: 'By country', note: 'Country page', loc: 'uk' },
  // Parents researching (blog posts)
  { kw: 'how to teach phonics at home', g: 'Parents researching', note: 'High-interest how-to' },
  { kw: 'what age to start phonics', g: 'Parents researching', note: 'Answer clearly in the first paragraph' },
  { kw: 'how long does it take to learn phonics', g: 'Parents researching', note: 'Question keyword' },
  { kw: 'difference between phonics and reading', g: 'Parents researching', note: 'Question keyword' },
  { kw: 'is online phonics effective', g: 'Parents researching', note: 'Builds trust before booking' },
  { kw: 'why is my child not reading at 6', g: 'Parents researching', note: 'Worried parents convert well' },
  { kw: 'phonics activities for preschoolers', g: 'Parents researching', note: 'Shareable on Instagram' },
  { kw: 'phonics sounds in order', g: 'Parents researching', note: 'Reference post parents bookmark' },
  { kw: 'how many phonics sounds are there', g: 'Parents researching', note: 'Question keyword' },
  // Reference content people search for
  { kw: 'cvc words list', g: 'Reference content', note: 'Printable list pages attract links' },
  { kw: 'letter sounds a to z', g: 'Reference content', note: 'Chart + audio tips' },
  { kw: 'phonics sounds chart', g: 'Reference content', note: 'Image-friendly' },
  { kw: 'phonics worksheets for kindergarten', g: 'Reference content', note: 'Free printable = lead magnet' },
  { kw: 'blending words for beginners', g: 'Reference content', note: 'Links to your blending post' },
]

const STOP = new Set(['a', 'an', 'the', 'to', 'for', 'of', 'in', 'is', 'my', 'at', 'and', 'how', 'what', 'why', 'do', 'does', 'are'])
const sig = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w))
const stem = w => w.replace(/(ing|ed|es|s)$/, '')

// 'post' (an article already targets it), 'page' (a country page covers it), or 'gap'
export function coverage(item, posts) {
  if (item.loc) return { state: 'page', where: `/online-phonics-classes/${item.loc}` }
  const need = sig(item.kw).map(stem)
  for (const p of posts.filter(p => p.published)) {
    if (String(p.focusKeyword || '').toLowerCase().trim() === item.kw.toLowerCase()) return { state: 'post', where: `/blog/${p.slug}`, title: p.title }
    const have = new Set(sig(`${p.title} ${p.slug} ${p.focusKeyword || ''}`).map(stem))
    if (need.length >= 2 && need.filter(w => have.has(w)).length >= Math.min(need.length, Math.max(2, need.length - 1))) return { state: 'post', where: `/blog/${p.slug}`, title: p.title }
  }
  return { state: 'gap' }
}

export const titleCase = s => s.replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\b(For|To|In|Of|At|And|The|A)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase())

export function draftFor(item) {
  const kw = item.kw
  return {
    title: titleCase(kw) + (/^(how|what|why|is|when)/i.test(kw) ? '?' : ''),
    focusKeyword: kw, category: 'Phonics Tips', published: false,
    content: `Answer "${kw}" directly in the first two sentences, then explain in plain language. [Replace this paragraph.]

## What parents should know about ${kw}

[Two or three short paragraphs. Use the phrase "${kw}" naturally once or twice.]

## Simple steps to get started

- [Step 1]
- [Step 2]
- [Step 3]

## Common questions

[Answer two real questions parents ask. Short sentences.]

## Need help?

If you would like guided, friendly phonics lessons for your child, [book a demo class](/book-demo) or see [our classes](/classes).`,
  }
}
