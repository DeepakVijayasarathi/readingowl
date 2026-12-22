'use client'
import { useEffect, useRef, useState } from 'react'
import Icon from '@/components/Icon'

function Reel({ r, active, onPlay }) {
  return (
    <figure className="reel">
      <div className="reel-box">
        {active ? (
          <iframe src={r.embed} title={r.caption || 'Instagram reel'} loading="lazy" allowFullScreen scrolling="no" />
        ) : (
          <button className="reel-play" onClick={onPlay} aria-label={`Play reel ${r.caption || ''}`}>
            <img src={r.thumb || '/logo/reading-owl-orange.webp'} alt="" className={r.thumb ? 'reel-thumb' : ''} width="360" height="640" />
            <span className="play"><Icon name="play" size={26} /></span>
            <small>Tap to watch</small>
          </button>
        )}
      </div>
      {r.caption && <figcaption>{r.caption}</figcaption>}
    </figure>
  )
}

// All reels in one rolling strip: auto-advances, loops, pauses on hover/touch or while a reel is playing.
export default function Reels({ reels }) {
  const track = useRef(null)
  const [playing, setPlaying] = useState(null)
  const [paused, setPaused] = useState(false)
  const [canRoll, setCanRoll] = useState(false)

  const step = () => {
    const t = track.current; if (!t) return 0
    const c = t.querySelector('.reel-slide'); return c ? c.offsetWidth + 24 : 0
  }
  const go = dir => {
    const t = track.current; if (!t) return
    const max = t.scrollWidth - t.clientWidth
    if (dir > 0 && t.scrollLeft >= max - 8) t.scrollTo({ left: 0, behavior: 'smooth' })
    else if (dir < 0 && t.scrollLeft <= 8) t.scrollTo({ left: max, behavior: 'smooth' })
    else t.scrollBy({ left: dir * step(), behavior: 'smooth' })
  }

  useEffect(() => {
    const check = () => { const t = track.current; if (t) setCanRoll(t.scrollWidth > t.clientWidth + 8) }
    check(); window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [reels.length])

  useEffect(() => {
    if (!canRoll || paused || playing != null) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => go(1), 3500)
    return () => clearInterval(id)
  }, [canRoll, paused, playing])

  return (
    <div className="reels-roll" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)} onTouchEnd={() => setTimeout(() => setPaused(false), 6000)}>
      <div className={`reels-track ${canRoll ? '' : 'center'}`} ref={track} role="region" aria-label="Instagram reels">
        {reels.map(r => (
          <div className="reel-slide" key={r.id}>
            <Reel r={r} active={playing === r.id} onPlay={() => setPlaying(r.id)} />
          </div>
        ))}
      </div>
      {canRoll && (
        <div className="reels-nav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous reel"><Icon name="arrow" size={20} style={{ transform: 'rotate(180deg)' }} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next reel"><Icon name="arrow" size={20} /></button>
        </div>
      )}
    </div>
  )
}
