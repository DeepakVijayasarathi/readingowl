'use client'
import { useEffect } from 'react'

// Magic-wand pointer with a sparkle trail. Mouse users only; touch screens are left alone,
// and the sparkles stay off for visitors who ask for reduced motion.
const COLORS = ['#ffc93c', '#ff7a1a', '#ec4899', '#7c5cff', '#14b8a6']

export default function MagicCursor() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const root = document.documentElement
    root.classList.add('magic')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => root.classList.remove('magic')

    const layer = document.createElement('div')
    layer.className = 'spark-layer'
    layer.setAttribute('aria-hidden', 'true')
    document.body.appendChild(layer)

    const spark = (x, y, spread, size) => {
      if (layer.childElementCount > 60) return
      const s = document.createElement('i')
      s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${COLORS[Math.floor(Math.random() * COLORS.length)]};--dx:${(Math.random() - .5) * spread}px;--dy:${(Math.random() - .35) * spread}px`
      s.addEventListener('animationend', () => s.remove())
      layer.appendChild(s)
    }
    let last = 0
    const move = e => {
      if (e.pointerType !== 'mouse' || e.timeStamp - last < 45) return
      last = e.timeStamp
      spark(e.clientX, e.clientY, 44, 11 + Math.random() * 11)
    }
    const click = e => { if (e.pointerType === 'mouse') for (let i = 0; i < 14; i++) spark(e.clientX, e.clientY, 130, 12 + Math.random() * 14) }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', click, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', click)
      layer.remove()
      root.classList.remove('magic')
    }
  }, [])
  return null
}
