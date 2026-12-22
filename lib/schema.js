// Field definitions: used by the admin UI and to whitelist/sanitize API input.
export const SCHEMAS = {
  jobs: {
    label: 'Job openings', title: 'title',
    help: 'Open positions shown on the Careers page. Only add real openings; hide or delete a job once it is filled.',
    fields: [
      { k: 'title', l: 'Job title', t: 'text', max: 120, req: true, ph: 'e.g. Phonics teacher' },
      { k: 'type', l: 'Job type', t: 'select', opts: ['Part-time', 'Full-time', 'Freelance', 'Internship'], d: 'Part-time' },
      { k: 'location', l: 'Location', t: 'text', max: 120, ph: 'e.g. Online / work from home' },
      { k: 'description', l: 'What the job involves and who can apply', t: 'textarea', max: 3000, req: true },
      { k: 'order', l: 'Order (1 = first)', t: 'number', d: 1, help: 'You can also drag rows in the list to reorder.' },
      { k: 'published', l: 'Show on website', t: 'bool', d: true },
    ],
  },
  products: {
    label: 'Shop products', title: 'name',
    help: 'Story books and worksheets shown on the Shop page. Customers tap Enquire on WhatsApp to order. Only add products you actually sell, with the real price.',
    fields: [
      { k: 'name', l: 'Product name', t: 'text', max: 120, req: true },
      { k: 'type', l: 'Type', t: 'select', opts: ['Story book', 'Worksheet', 'Bundle'], d: 'Story book' },
      { k: 'price', l: 'Price (as you want it shown, e.g. Rs 299)', t: 'text', max: 60 },
      { k: 'description', l: 'Short description', t: 'textarea', max: 1000 },
      { k: 'image', l: 'Product image (optional)', t: 'image' },
      { k: 'sample', l: 'Sample pages (optional PDF, anyone can read it)', t: 'pdf' },
      { k: 'order', l: 'Order (1 = first)', t: 'number', d: 1, help: 'You can also drag rows in the list to reorder.' },
      { k: 'published', l: 'Show on website', t: 'bool', d: true },
    ],
  },
  reels: {
    label: 'Instagram Reels', title: 'caption',
    help: 'Paste the link of any public Instagram reel or post. It is embedded on the home page.',
    fields: [
      { k: 'url', l: 'Instagram reel / post URL', t: 'url', max: 300, req: true, ph: 'https://www.instagram.com/reel/XXXXXXXX/' },
      { k: 'caption', l: 'Short caption (optional)', t: 'text', max: 200 },
      { k: 'order', l: 'Order (1 = first)', t: 'number', d: 1, help: 'You can also drag rows in the list to reorder.' },
      { k: 'published', l: 'Show on website', t: 'bool', d: true },
    ],
  },
  reviews: {
    label: 'Client Reviews', title: 'name',
    help: 'Add only real reviews from parents (with their permission).',
    fields: [
      { k: 'name', l: 'Parent name', t: 'text', max: 80, req: true },
      { k: 'location', l: 'City / country', t: 'text', max: 80 },
      { k: 'rating', l: 'Stars (1-5)', t: 'number', d: 5, min: 1, max: 5 },
      { k: 'text', l: 'Review', t: 'textarea', req: true, max: 1500 },
      { k: 'source', l: 'Source', t: 'select', opts: ['Google', 'Instagram', 'WhatsApp', 'Facebook', 'Direct'], d: 'Google' },
      { k: 'order', l: 'Order (1 = first)', t: 'number', d: 1, help: 'You can also drag rows in the list to reorder.' },
      { k: 'published', l: 'Show on website', t: 'bool', d: true },
    ],
  },
  posts: {
    label: 'Blog Posts', title: 'title',
    help: 'Content tips: "## Heading", "### Sub-heading", lines starting with "- " make a list, blank line = new paragraph.',
    fields: [
      { k: 'title', l: 'Title', t: 'text', req: true },
      { k: 'slug', l: 'URL slug (auto from title if empty)', t: 'text' },
      { k: 'category', l: 'Category', t: 'text', d: 'Phonics Tips' },
      { k: 'date', l: 'Date', t: 'date' },
      { k: 'scheduledAt', l: 'Publish date & time (optional)', t: 'datetime-local' },
      { k: 'coverImage', l: 'Cover image (optional)', t: 'image' },
      { k: 'excerpt', l: 'Short summary (shown on cards)', t: 'textarea' },
      { k: 'content', l: 'Article content', t: 'textarea', req: true, big: true },
      { k: 'contentAppendix', l: 'Extended guide & FAQs', t: 'textarea', big: true },
      { k: 'seoTitle', l: 'SEO title (optional, ~60 chars)', t: 'text' },
      { k: 'seoDescription', l: 'SEO description (optional, ~155 chars)', t: 'textarea' },
      { k: 'focusKeyword', l: 'Focus keyword', t: 'text' },
      { k: 'canonical', l: 'Canonical URL (leave empty unless republishing elsewhere)', t: 'url' },
      { k: 'noindex', l: 'Hide from search engines (noindex)', t: 'bool', d: false },
      { k: 'published', l: 'Published', t: 'bool', d: true },
    ],
  },
  programs: {
    label: 'Programs', title: 'name',
    fields: [
      { k: 'icon', l: 'Icon', t: 'select', opts: ['book', 'speaker', 'trend', 'sparkles', 'pencil', 'smile', 'globe', 'target'], d: 'book' },
      { k: 'name', l: 'Program name', t: 'text', max: 100, req: true },
      { k: 'age', l: 'Age group (optional)', t: 'text', max: 60 },
      { k: 'description', l: 'Short description (shown on cards)', t: 'textarea', req: true, max: 600 },
      { k: 'slug', l: 'URL slug (auto from name if empty)', t: 'text' },
      { k: 'details', l: 'Full page content (same formatting as blog)', t: 'textarea', big: true },
      { k: 'seoTitle', l: 'SEO title (optional)', t: 'text' },
      { k: 'seoDescription', l: 'SEO description (optional)', t: 'textarea' },
      { k: 'order', l: 'Order (1 = first)', t: 'number', d: 1, help: 'You can also drag rows in the list to reorder.' },
      { k: 'published', l: 'Show on website', t: 'bool', d: true },
    ],
  },
  faqs: {
    label: 'FAQs', title: 'question',
    fields: [
      { k: 'question', l: 'Question', t: 'text', max: 250, req: true },
      { k: 'answer', l: 'Answer', t: 'textarea', req: true, max: 3000 },
      { k: 'order', l: 'Order (1 = first)', t: 'number', d: 1, help: 'You can also drag rows in the list to reorder.' },
      { k: 'published', l: 'Show on website', t: 'bool', d: true },
    ],
  },
}

export const LEAD_STATUSES = ['new', 'contacted', 'demo booked', 'enrolled', 'lost']
// Only these lead fields may be changed from the admin panel.
export const LEAD_FIELDS = [
  { k: 'status', l: 'Status', t: 'select', opts: LEAD_STATUSES },
  { k: 'notes', l: 'Notes', t: 'textarea' },
  { k: 'followUp', l: 'Follow-up date', t: 'date' },
]

export const SETTINGS_FIELDS = [
  { g: 'Hero section' },
  { k: 'heroTitle', l: 'Headline', t: 'text' },
  { k: 'heroText', l: 'Sub-text', t: 'textarea' },
  { k: 'ctaText', l: 'Main button text', t: 'text' },
  { g: 'About page' },
  { k: 'aboutText', l: 'About us text (## headings, - lists, blank line = paragraph)', t: 'textarea', big: true },
  { g: 'Educator profile (shown on blog articles)' },
  { k: 'authorName', l: 'Educator / team name', t: 'text' },
  { k: 'authorRole', l: 'Role', t: 'text' },
  { k: 'authorQualifications', l: 'Qualifications (verified facts only)', t: 'text' },
  { k: 'authorBio', l: 'Short educator bio', t: 'textarea' },
  { k: 'authorImage', l: 'Educator photograph URL', t: 'url' },
  { g: 'Contact' },
  { k: 'whatsapp', l: 'WhatsApp number with country code, digits only (e.g. 917972697722)', t: 'text' },
  { k: 'phone', l: 'Phone', t: 'text' },
  { k: 'email', l: 'Email', t: 'text' },
  { g: 'Social links' },
  { k: 'instagram', l: 'Instagram URL', t: 'url' },
  { k: 'facebook', l: 'Facebook URL', t: 'url' },
  { k: 'youtube', l: 'YouTube URL', t: 'url' },
  { g: 'SEO (home page & defaults)' },
  { k: 'seoTitle', l: 'Page title (~60 chars)', t: 'text' },
  { k: 'seoDescription', l: 'Meta description (~155 chars)', t: 'textarea' },
  { k: 'seoKeywords', l: 'Keywords (comma separated)', t: 'text' },
  { k: 'googleVerification', l: 'Google Search Console verification code (the content value only)', t: 'text' },
  { k: 'ogImage', l: 'Social share image URL', t: 'url' },
  { k: 'bingVerification', l: 'Bing Webmaster verification code (content value only)', t: 'text' },
  { k: 'twitterHandle', l: 'X / Twitter handle (e.g. @readingowl)', t: 'text' },
  { k: 'gaId', l: 'Google Analytics 4 ID (e.g. G-XXXXXXXXXX)', t: 'text' },
  { k: 'robotsExtra', l: 'Extra robots.txt disallow paths, one per line (optional)', t: 'textarea' },
]

export function sanitize(fields, body, partialOk = false) {
  const out = {}
  for (const f of fields) {
    if (!f.k) continue
    if (!(f.k in body)) { if (!partialOk && f.t === 'bool') out[f.k] = false; continue }
    const v = body[f.k]
    if (f.t === 'bool') out[f.k] = v === true || v === 'true'
    else if (f.t === 'select' && f.opts && !f.opts.includes(v)) continue
    else if (f.t === 'number') out[f.k] = Math.max(f.min ?? 0, Math.min(f.k === 'order' ? 100000 : (f.max ?? 1000), Number(v) || (f.min ?? 0)))
    else out[f.k] = String(v ?? '').trim().slice(0, f.t === 'textarea' ? 50000 : 600)
  }
  return out
}
// Returns { fieldKey: message } for required, max-length and URL problems (empty object = valid).
export function fieldErrors(fields, data) {
  const errs = {}
  for (const f of fields) {
    if (!f.k || f.t === 'bool') continue
    const v = data[f.k]
    if (f.req && !v && v !== 0) { errs[f.k] = `${f.l} is required`; continue }
    if (typeof v !== 'string' || !v) continue
    if (f.max && v.length > f.max) errs[f.k] = `${f.l} is too long (${v.length}/${f.max} characters)`
    else if ((f.t === 'url' || f.t === 'image' || f.t === 'pdf') && /^\s*(javascript|data|vbscript):/i.test(v)) errs[f.k] = `${f.l} is not a valid address`
  }
  return errs
}
export function errorMessage(errs) { return Object.values(errs).join('; ') }
export function missingRequired(fields, data) {
  return fields.filter(f => f.req && !data[f.k]).map(f => f.l)
}
