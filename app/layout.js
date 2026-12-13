import './globals.css'
import { Poppins, Inter } from 'next/font/google'
import { getSettings } from '@/lib/db'
import Script from 'next/script'
import Track from '@/components/Track'
import { SITE_URL } from '@/lib/format'

const head = Poppins({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-head', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })

export const viewport = { themeColor: '#ff7a1a', width: 'device-width', initialScale: 1 }

export async function generateMetadata() {
  const s = await getSettings()
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.seoTitle, template: `%s | ${s.businessName}` },
    description: s.seoDescription,
    keywords: s.seoKeywords,
    ...(s.googleVerification || s.bingVerification ? { verification: { ...(s.googleVerification ? { google: s.googleVerification } : {}), ...(s.bingVerification ? { other: { 'msvalidate.01': s.bingVerification } } : {}) } } : {}),
    applicationName: s.businessName,
    alternates: { canonical: '/' },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    icons: { icon: '/logo/reading-owl-orange.png', apple: '/logo/reading-owl-orange.png' },
    openGraph: { type: 'website', locale: 'en', siteName: s.businessName, title: s.seoTitle, description: s.seoDescription, url: '/', ...(s.ogImage ? { images: [s.ogImage] } : {}) },
    twitter: { card: 'summary_large_image', title: s.seoTitle, description: s.seoDescription, ...(s.twitterHandle ? { site: s.twitterHandle } : {}) },
  }
}

export default async function RootLayout({ children }) {
  const { gaId } = await getSettings()
  const ga = /^G-[A-Z0-9]{4,}$/.test(gaId || '') ? gaId : null
  return (
    <html lang="en" className={`${head.variable} ${body.variable}`}>
      <body>
        {children}
        <Track />
        {ga && <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>}
      </body>
    </html>
  )
}
