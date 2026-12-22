import './globals.css'
import localFont from 'next/font/local'
import { getSettings } from '@/lib/db'
import Script from 'next/script'
import Track from '@/components/Track'
import Gtm from '@/components/Gtm'
import { SITE_URL } from '@/lib/format'

const head = localFont({ src: [
  { path: './fonts/poppins-latin-500-normal.woff2', weight: '500', style: 'normal' },
  { path: './fonts/poppins-latin-600-normal.woff2', weight: '600', style: 'normal' },
  { path: './fonts/poppins-latin-700-normal.woff2', weight: '700', style: 'normal' },
], variable: '--font-head', display: 'swap' })
const body = localFont({ src: './fonts/inter-latin-wght-normal.woff2', weight: '100 900', variable: '--font-body', display: 'swap' })

export const viewport = { themeColor: '#ff7a1a', width: 'device-width', initialScale: 1 }

export async function generateMetadata() {
  const s = await getSettings()
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: s.seoTitle, template: `%s | ${s.businessName}` },
    description: s.seoDescription,
    ...(s.googleVerification || s.bingVerification ? { verification: { ...(s.googleVerification ? { google: s.googleVerification } : {}), ...(s.bingVerification ? { other: { 'msvalidate.01': s.bingVerification } } : {}) } } : {}),
    applicationName: s.businessName,
    alternates: { canonical: '/', types: { 'application/rss+xml': `${SITE_URL}/feed.xml` } },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    icons: { icon: [{ url: '/logo/icon-48.png', sizes: '48x48', type: 'image/png' }, { url: '/logo/icon-512.png', sizes: '512x512', type: 'image/png' }], apple: '/logo/icon-180.png' },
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
        <Gtm />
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
