'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Privacy-friendly page-view beacon: no cookies, honours Do Not Track, ignores /admin.
export default function Track() {
  const path = usePathname()
  useEffect(() => {
    if (!path || path.startsWith('/admin')) return
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
    let entrance = false
    try { if (!sessionStorage.getItem('ro_s')) { sessionStorage.setItem('ro_s', '1'); entrance = true } } catch { entrance = true }
    const q = new URLSearchParams(location.search)
    if (entrance) { try { sessionStorage.setItem('ro_entry', JSON.stringify({ landing: path, ref: document.referrer || '', m: q.has('gclid') ? 'google_ads' : q.get('utm_medium') || '' })) } catch {} }
    const body = JSON.stringify({ p: path, e: entrance ? 1 : 0, r: entrance ? document.referrer : '', m: q.has('gclid') ? 'google_ads' : q.get('utm_medium') || '', n: document.querySelector('[data-404]') ? 1 : 0 })
    const t = setTimeout(() => { navigator.sendBeacon ? navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' })) : fetch('/api/track', { method: 'POST', body, keepalive: true }) }, 300)
    return () => clearTimeout(t)
  }, [path])
  useEffect(() => {
    if (!path || path.startsWith('/admin')) return
    const click = e => {
      const link = e.target.closest('a')
      if (!link) return
      const href = link.getAttribute('href') || ''
      const action = link.dataset.track || (href.includes('wa.me') ? 'whatsapp_click' : href.includes('book-demo') || href === '#book-demo' ? 'demo_click' : '')
      if (!action) return
      const body = JSON.stringify({ p: path, a: action })
      if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))
      else fetch('/api/track', { method: 'POST', body, keepalive: true })
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [path])
  return null
}
