'use client'
import { useEffect, useRef, useState } from 'react'
import Icon from '@/components/Icon'

function Card({ r }) {
  const [open, setOpen] = useState(false)
  const long = r.text.length > 330
  return (
    <blockquote className="review">
      {r.rating > 0 && <div className="stars" role="img" aria-label={`${r.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map(n => <Icon key={n} name={n <= r.rating ? 'star' : 'star-o'} size={18} />)}</div>}
      <p className={long && !open ? 'clamp' : ''}>{r.text}</p>
      {long && <button type="button" className="rv-more" onClick={() => setOpen(o => !o)} aria-expanded={open}>{open ? 'Show less' : 'Read more'}</button>}
      <footer><span className="avatar">{r.name[0]}</span><span><b>{r.name}</b>{r.location && <><br /><small>{r.location}</small></>}</span>{r.source && <span className="src">{r.source}</span>}</footer>
    </blockquote>
  )
}

// Parent reviews in a rolling strip: auto-advances, loops, pauses on hover/touch, arrows to move.
export default function ReviewsRoll({ reviews }) {
  const track = useRef(null)
  const [paused, setPaused] = useState(false)
  const [canRoll, setCanRoll] = useState(false)

  const go = dir => {
    const t = track.current; if (!t) return
    const c = t.querySelector('.rv-slide'); const step = c ? c.offsetWidth + 22 : 0
    const max = t.scrollWidth - t.clientWidth
    if (dir > 0 && t.scrollLeft >= max - 8) t.scrollTo({ left: 0, behavior: 'smooth' })
    else if (dir < 0 && t.scrollLeft <= 8) t.scrollTo({ left: max, behavior: 'smooth' })
    else t.scrollBy({ left: dir * step, behavior: 'smooth' })
  }
  useEffect(() => {
    const check = () => { const t = track.current; if (t) setCanRoll(t.scrollWidth > t.clientWidth + 8) }
    check(); window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [reviews.length])
  useEffect(() => {
    if (!canRoll || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => go(1), 4200)
    return () => clearInterval(id)
  }, [canRoll, paused])

  return (
    <div className="rv-roll" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)} onTouchEnd={() => setTimeout(() => setPaused(false), 6000)}>
      <div className={`rv-track ${canRoll ? '' : 'center'}`} ref={track} role="region" aria-label="Parent reviews">
        {reviews.map(r => (
          <div className="rv-slide" key={r.id}>
            <Card r={r} />
          </div>
        ))}
      </div>
      {canRoll && (
        <div className="reels-nav">
          <button type="button" onClick={() => go(-1)} aria-label="Previous review"><Icon name="arrow" size={20} style={{ transform: 'rotate(180deg)' }} /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next review"><Icon name="arrow" size={20} /></button>
        </div>
      )}
    </div>
  )
}
