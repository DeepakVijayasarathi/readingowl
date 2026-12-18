'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Icon from '@/components/Icon'

const KEY = 'ro_promo'
const DAY = 864e5
// Pages where the visitor is already doing something we should not interrupt.
const QUIET = ['/book-demo', '/contact', '/careers', '/privacy-policy', '/plans']

// Opens once a day per browser: after 12 seconds, after scrolling half the page,
// or when the mouse leaves towards the browser's tabs.
export default function PromoPopup({ wa }) {
  const ref = useRef(null)
  const path = usePathname()

  useEffect(() => {
    if (QUIET.some(p => path.startsWith(p))) return
    try { if (Date.now() - Number(localStorage.getItem(KEY) || 0) < DAY) return } catch {}
    let done = false
    const stop = () => { done = true; clearTimeout(timer); window.removeEventListener('scroll', scroll); document.removeEventListener('mouseout', leave) }
    const open = () => {
      const d = ref.current
      // Never cover a form the visitor is typing in, or the open mobile menu.
      if (done || !d || d.open || document.activeElement?.matches('input,textarea,select,iframe') || document.querySelector('.hdr nav.open')) return
      stop()
      d.showModal()
      try { localStorage.setItem(KEY, String(Date.now())) } catch {}
    }
    const scroll = () => { if (window.scrollY > (document.body.scrollHeight - window.innerHeight) * .5) open() }
    const leave = e => { if (!e.relatedTarget && e.clientY <= 0) open() }
    const timer = setTimeout(open, 12000)
    window.addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('mouseout', leave)
    return stop
  }, [path])

  const close = () => ref.current?.close()
  return (
    <dialog ref={ref} className="promo" aria-labelledby="promo-t" onClick={e => e.target === ref.current && close()}>
      <div className="promo-top">
        <button type="button" className="promo-x" aria-label="Close" onClick={close}><Icon name="x" size={20} /></button>
        <span className="promo-star a"><Icon name="sparkles" size={26} /></span>
        <span className="promo-star b"><Icon name="star" size={16} /></span>
        <span className="promo-star c"><Icon name="sparkles" size={18} /></span>
        <img src="/logo/reading-owl-orange.webp" alt="" width="120" height="102" />
      </div>
      <div className="promo-body">
        <h2 id="promo-t">Spark your child&apos;s love of reading</h2>
        <p>Meet the teacher in a live demo class. We will suggest the right starting level. No payment needed.</p>
        <Link className="btn" href="/book-demo" onClick={close}><Icon name="calendar" size={19} /> Book a demo</Link>
        <Link className="btn ghost" href="/#find-level" onClick={close}><Icon name="sparkles" size={18} /> Find your level</Link>
        <a className="promo-wa" href={wa} target="_blank" rel="noreferrer" onClick={close}><Icon name="message" size={17} /> Enquire on WhatsApp</a>
      </div>
    </dialog>
  )
}
