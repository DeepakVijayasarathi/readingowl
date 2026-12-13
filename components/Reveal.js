'use client'
import { useEffect, useRef, useState } from 'react'

// Content is visible by default (SEO / no-JS safe); only below-the-fold blocks animate in.
export default function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [hide, setHide] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    setHide(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setHide(false); io.disconnect() } }, { threshold: 0.12 })
    io.observe(el)
    // Failsafe: content must never stay hidden if the observer misfires
    const check = () => { if (el.getBoundingClientRect().top < window.innerHeight * 0.95) { setHide(false); cleanup() } }
    const cleanup = () => { io.disconnect(); window.removeEventListener('scroll', check); window.removeEventListener('resize', check) }
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return cleanup
  }, [])
  return <div ref={ref} className={`rv ${hide ? 'rv-hide' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}
