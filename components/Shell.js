import { getSettings, list } from '@/lib/db'
import { waLink } from '@/lib/format'
import Header from './Header'
import Footer from './Footer'
import FloatingActions from './FloatingActions'
import PromoPopup from './PromoPopup'
import MagicCursor from './MagicCursor'

// Wraps every public page. Pass `settings` if the page already loaded them.
export default async function Shell({ children }) {
  const [s, programs] = await Promise.all([getSettings(), list('programs', { publishedOnly: true })])
  const wa = waLink(s)
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header wa="/book-demo" cta="Book a demo" />
      <main id="main">{children}</main>
      <Footer s={s} programs={programs} />
      <FloatingActions wa={wa} demo="/book-demo" />
      <PromoPopup wa={wa} />
      <MagicCursor />
    </>
  )
}
