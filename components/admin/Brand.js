// Small inline logos (inline SVG, so the site's security policy needs no changes).
const svg = (size, children, viewBox = '0 0 24 24') => <svg className="brand-logo" width={size} height={size} viewBox={viewBox} aria-hidden="true" focusable="false">{children}</svg>
const line = { fill: 'none', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }

const LOGOS = {
  meta: <path {...line} stroke="#0866ff" d="M2.5 15.5C2.5 10.500 4.500 6.500 7 6.500c4 0 6.500 11 10.500 11 2.400 0 4-2 4-5 0-3.500-1.800-6-4.200-6-4.300 0-6.300 11-10.600 11-2.500 0-4.200-.8-4.200-2z" />,
  google_ads: <><path d="M9 5.5 3.6 15.2" stroke="#fbbc04" strokeWidth="6.4" strokeLinecap="round" /><path d="M14.800 5.500 20.400 15.800" stroke="#4285f4" strokeWidth="6.4" strokeLinecap="round" /><circle cx="5" cy="17.5" r="3.2" fill="#34a853" /></>,
  seo: <><circle cx="10.5" cy="10.5" r="7" {...line} stroke="#4285f4" /><path d="m15.7 15.7 5 5" {...line} stroke="#ea4335" /><path d="M7.500 13v-2M10.500 13V8M13.500 13v-3.500" {...line} stroke="#34a853" /></>,
  whatsapp: <><path d="M12 2.5a9.3 9.3 0 0 0-8 14.1L2.700 21.500l5-1.300A9.300 9.300 0 1 0 12 2.500z" fill="#25d366" /><path d="M8.600 7.600c.3-.3.8-.3 1 .1l1 2.2-.8 1c.8 1.600 2 2.800 3.600 3.600l1-.9 2.2 1c.3.2.3.8 0 1.200-.6.9-1.800 1.300-3 1-2.900-.8-5.200-3.100-6-6-.2-1.100.2-2.400 1-3.200z" fill="#fff" /></>,
  sheets: <><path d="M5 2h9l5 5v15H5z" fill="#0f9d58" /><path d="M14 2v5h5z" fill="#87ceac" /><path d="M8 11h8v7H8zM8 14.500h8M11.500 11v7" stroke="#fff" strokeWidth="1.3" fill="none" /></>,
  social: <><rect x="3" y="3" width="18" height="18" rx="5.5" {...line} stroke="#e1306c" /><circle cx="12" cy="12" r="4" {...line} stroke="#e1306c" /><circle cx="17.3" cy="6.7" r="1.3" fill="#e1306c" /></>,
  direct: <><path {...line} stroke="#64748b" d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700L12 17" /></>,
  referral: <><path {...line} stroke="#8b5cf6" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  campaign: <path {...line} stroke="#f97316" d="M4 10v4h3l9 5V5L7 10zM19.500 9.500a3.500 3.500 0 0 1 0 5" />,
}
const ALIAS = { organic: 'seo', google: 'sheets' }

export default function Brand({ name, size = 16 }) {
  const logo = LOGOS[name] || LOGOS[ALIAS[name]]
  return logo ? svg(size, logo) : null
}
