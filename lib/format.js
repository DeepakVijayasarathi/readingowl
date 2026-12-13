export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export function waLink(settings, text = 'Hi Reading Owl! I would like to know more about your phonics classes.') {
  return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`
}
export function reelEmbed(url) {
  const m = /instagram\.com\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/.exec(url || '')
  if (!m) return null
  return `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/embed`
}
export function fmtDate(d) {
  if (!d) return ''
  const t = new Date(d)
  return isNaN(t) ? '' : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const demoLink = settings => waLink(settings, 'Hi Reading Owl! I would like to book a demo class for my child.')
