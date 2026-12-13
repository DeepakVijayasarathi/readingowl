import Icon from './Icon'

export default function CtaBand({ wa, cta, demo, title = 'Ready to help your child love reading?', text = 'Message us on WhatsApp and we will find a class time that suits your family.' }) {
  return (
    <section className="sec">
      <div className="cta-band">
        <h2>{title}</h2><p>{text}</p>
        <div className="cta-btns">
          {demo && <a className="btn" href={demo} target="_blank" rel="noreferrer"><Icon name="calendar" size={20} /> Book a demo</a>}
          <a className={demo ? 'btn wa' : 'btn'} href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={20} /> {cta}</a>
        </div>
      </div>
    </section>
  )
}
