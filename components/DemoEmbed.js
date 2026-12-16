'use client'
import { useEffect, useRef, useState } from 'react'

const SRC = 'https://meettomanage.cloud/t/readingowl/embed/book-demo'

// Booking form hosted by Meet to Manage. It grows to fit the form and reports a booking.
export default function DemoEmbed({ wa }) {
  const frame = useRef(null)
  const [booked, setBooked] = useState(false)
  useEffect(() => {
    const onMsg = e => {
      if (e.origin !== 'https://meettomanage.cloud') return
      const d = e.data
      if (!d || d.source !== 'meettomanage') return
      if (d.type === 'resize' && frame.current && Number(d.height) > 0) frame.current.style.height = Math.round(d.height) + 'px'
      if (d.type === 'demo-booked') {
        setBooked(true)
        const body = JSON.stringify({ p: location.pathname, a: 'demo_booked' })
        if (navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])
  return (
    <div className="embed-card">
      <iframe ref={frame} src={SRC} title="Book a demo class" loading="lazy" allow="clipboard-write" style={{ width: '100%', height: 680, border: 0, display: 'block' }} />
      {booked && <p className="embed-ok" role="status">Thank you! Your demo request is in. We will confirm your class time shortly.</p>}
      <p className="embed-alt">Prefer to chat? <a href={wa} target="_blank" rel="noreferrer">Message us on WhatsApp</a></p>
    </div>
  )
}
