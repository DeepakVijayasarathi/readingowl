import Link from 'next/link'
import { LOCATIONS } from '@/lib/locations'
import Icon from '@/components/Icon'
import Flag from './Flag'
import PoweredBy from './PoweredBy'
import { APP_INSTALL } from '@/lib/links'

export default function Footer({ s, programs = [] }) {
  return (
    <footer className="ftr">
      <div className="ftr-in">
        <div>
          <img src="/logo/reading-owl-orange-sm.webp" alt="The Reading Owl" height="64" width="75" />
          <p>{s.heroTitle}. Live online phonics classes for kids.</p>
        </div>
        <nav aria-label="Classes">
          <p className="ftr-title">Classes</p>
          {programs.map(p => <Link key={p.id} href={`/classes/${p.slug}`}>{p.name}</Link>)}
          <Link href="/classes">All classes</Link>
          <Link href="/phonics-classes-for/4-year-olds">Phonics for 4 year olds</Link>
          <Link href="/phonics-classes-for/5-year-olds">Phonics for 5 year olds</Link>
          <Link href="/phonics-classes-for/6-year-olds">Phonics for 6 year olds</Link>
          <Link href="/subjects">Subjects</Link>
          <Link href="/plans">Courses and fees</Link>
          <Link href="/shop">Story books and worksheets</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/free-phonics-assessment">Free phonics assessment</Link>
          <Link href="/app-and-games">App, games and reels</Link>
          <Link href="/book-demo">Book a demo</Link>
        </nav>
        <nav aria-label="Where we teach">
          <p className="ftr-title">Where we teach</p>
          <Link className="fl" href="/where-we-teach"><Icon name="globe" size={20} /> All countries</Link>
          {LOCATIONS.map(l => <Link key={l.slug} className="fl" href={`/online-phonics-classes/${l.slug}`}><Flag code={l.code} size={20} />Phonics in {l.name}</Link>)}
        </nav>
        <div>
          <p className="ftr-title">Contact</p>
          {s.phone && <a className="fl" href={`tel:${s.phone}`}><Icon name="phone" size={17} /> {s.phone}</a>}
          {s.email && <a className="fl" href={`mailto:${s.email}`}><Icon name="mail" size={17} /> {s.email}</a>}
          {s.instagram && <a className="fl" href={s.instagram} target="_blank" rel="noreferrer"><Icon name="instagram" size={17} /> Instagram</a>}
          {s.facebook && <a className="fl" href={s.facebook} target="_blank" rel="noreferrer"><Icon name="facebook" size={17} /> Facebook</a>}
          {s.youtube && <a href={s.youtube} target="_blank" rel="noreferrer">YouTube</a>}
          <a className="fl" href="https://meettomanage.cloud/login" target="_blank" rel="noopener noreferrer"><Icon name="user" size={17} /> Student login</a>
          <a className="fl" href={APP_INSTALL} target="_blank" rel="noopener noreferrer" data-track="app_click"><Icon name="download" size={17} /> Download app</a>
          <Link className="fl" href="/contact"><Icon name="mail" size={17} /> Contact us</Link>
          <Link className="fl" href="/faq"><Icon name="help" size={17} /> FAQ</Link>
          <Link className="fl" href="/blog"><Icon name="file" size={17} /> Blog</Link>
          <Link className="fl" href="/phonics-glossary"><Icon name="book" size={17} /> Phonics glossary</Link>
          <Link className="fl" href="/careers"><Icon name="users" size={17} /> Careers</Link>
        </div>
      </div>
      <PoweredBy className="in-ftr" />
      <p className="copy">© {new Date().getFullYear()} {s.businessName}. All rights reserved.</p>
    </footer>
  )
}
