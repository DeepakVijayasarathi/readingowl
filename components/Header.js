'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Icon from '@/components/Icon'

const LINKS = [['/', 'Home'], ['/classes', 'Classes'], ['/about', 'About'], ['/blog', 'Blog'], ['/contact', 'Contact']]

export default function Header({ wa, cta }) {
  const [open, setOpen] = useState(false)
  const path = usePathname()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const act = h => (h === '/' ? path === '/' : path.startsWith(h))
  return (
    <header className={`hdr ${scrolled ? 'scrolled' : ''}`}>
      <div className="hdr-in">
        <Link href="/" className="brand" aria-label="The Reading Owl home">
          <img src="/logo/reading-owl-orange.png" alt="" width="58" height="50" /><b>The Reading Owl</b>
        </Link>
        <button className="burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} size={26} /></button>
        <nav aria-label="Main" className={open ? 'open' : ''}>
          {LINKS.map(([h, t]) => <Link key={h} href={h} className={act(h) ? 'act' : ''} onClick={() => setOpen(false)}>{t}</Link>)}
          <a className="btn small" href={wa} target="_blank" rel="noreferrer">{cta}</a>
        </nav>
      </div>
    </header>
  )
}
