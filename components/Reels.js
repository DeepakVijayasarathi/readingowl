'use client'
import { useState } from 'react'
import Icon from '@/components/Icon'

function Reel({ r }) {
  const [on, setOn] = useState(false)
  return (
    <figure className="reel">
      <div className="reel-box">
        {on ? (
          <iframe src={r.embed} title={r.caption || 'Instagram reel'} loading="lazy" allowFullScreen scrolling="no" />
        ) : (
          <button className="reel-play" onClick={() => setOn(true)} aria-label={`Play reel ${r.caption || ''}`}>
            <img src="/logo/reading-owl-orange.png" alt="" />
            <span className="play"><Icon name="play" size={26} /></span>
            <small>Tap to watch</small>
          </button>
        )}
      </div>
      {r.caption && <figcaption>{r.caption}</figcaption>}
    </figure>
  )
}

export default function Reels({ reels }) {
  return <div className="reels">{reels.map(r => <Reel key={r.id} r={r} />)}</div>
}
