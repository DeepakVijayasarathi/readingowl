import Icon from '@/components/Icon'

export default function FloatingActions({ wa, demo }) {
  return (
    <>
      {demo && <div className="mbar"><a className="btn" href={demo} target="_blank" rel="noreferrer"><Icon name="calendar" size={19} /> Book a demo</a><a className="mbar-wa" href={wa} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><Icon name="message" size={22} /></a></div>}
      <a className="float-wa" href={wa} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp"><Icon name="message" size={28} /></a>
    </>
  )
}
