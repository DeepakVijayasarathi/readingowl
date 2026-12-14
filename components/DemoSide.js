import Icon from '@/components/Icon'
import Reveal from '@/components/Reveal'

const STEPS = [
  ['calendar', 'Choose a time', 'Pick a slot that suits your family and time zone.'],
  ['smile', 'Meet the teacher', 'Your child joins a live demo class.'],
  ['target', 'Get your level', 'We suggest the right starting level and class timings.'],
]
const EXPECT = ['Free demo, no payment needed', 'One-to-one or small groups of 2 to 4, live online', 'Works on phone, tablet or laptop', 'For children from 3.5 years']

// Left column beside the booking form: steps, what to expect, and a help card. Sticky so it never leaves a gap.
export default function DemoSide({ s, wa, heading }) {
  return (
    <div className="book-side">
      {heading}
      {STEPS.map(([ic, t, d], i) => (
        <Reveal key={t} delay={i * 90}><div className={`demo-step c${i}`}><span className="ico"><Icon name={ic} size={24} /></span><div><b>{t}</b><p>{d}</p></div></div></Reveal>
      ))}
      <div className="demo-expect">
        <b>What to expect</b>
        <ul>{EXPECT.map(x => <li key={x}><Icon name="check" size={16} /> {x}</li>)}</ul>
      </div>
      <div className="demo-help">
        <b>Prefer to talk first?</b>
        <p>Message us and we will help you pick a time.</p>
        <div className="demo-help-row">
          <a className="btn wa" href={wa} target="_blank" rel="noreferrer"><Icon name="message" size={18} /> Enquire on WhatsApp</a>
          {s.email && <a className="line" href={`mailto:${s.email}`}><Icon name="mail" size={16} /> {s.email}</a>}
        </div>
      </div>
    </div>
  )
}
