import localFont from 'next/font/local'
import './admin.css'

const font = localFont({ src: '../fonts/plus-jakarta-sans-latin-wght-normal.woff2', weight: '200 800', variable: '--font-admin', display: 'swap' })

export const metadata = { title: 'Admin', robots: { index: false, follow: false } }
export default function AdminRoot({ children }) { return <div className={`${font.variable} adm-font`}>{children}</div> }
