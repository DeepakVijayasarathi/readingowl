'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Icon from '@/components/Icon'
import { APP_INSTALL } from '@/lib/links'

const LINKS = [['/', 'Home'], ['/about', 'About'], ['/plans', 'Courses'], ['/shop', 'Shop'], ['/blog', 'Blog']]

const LOGIN = 'https://meettomanage.cloud/login'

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
          <img src="/logo/reading-owl-orange-sm.webp" alt="" width="58" height="50" /><b>The Reading Owl</b>
        </Link>
        <button className="burger" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name={open ? 'x' : 'menu'} size={26} /></button>
        <nav aria-label="Main" className={open ? 'open' : ''}>
          {LINKS.map(([h, t]) => <Link key={h} href={h} className={act(h) ? 'act' : ''} onClick={() => setOpen(false)}>{t}</Link>)}
          <Link href="/#find-level" className="level-link" onClick={() => setOpen(false)}><Icon name="sparkles" size={16} /> <span className="ll-long">Find your level</span><span className="ll-short">Find level</span></Link>
          <a className="login-link" href={LOGIN} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}><Icon name="user" size={17} /> <span className="ll-long">Student login</span><span className="ll-short">Login</span></a>
          <a className="app-link" href={APP_INSTALL} target="_blank" rel="noopener noreferrer" title="Download app" data-track="app_click" onClick={() => setOpen(false)}><Icon name="download" size={18} /> <span className="al-text">Download</span></a>
          <a className="btn small" href={wa}>{cta}</a>
        </nav>
      </div>
    </header>
  )
}
