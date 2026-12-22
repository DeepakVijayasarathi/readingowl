import React from 'react'
import { SITE_URL } from './format'

export function JsonLd({ data }) {
  const arr = (Array.isArray(data) ? data : [data]).filter(Boolean)
  return arr.map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)
}
export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path })),
  }
}
export function faqLd(faqs) {
  if (!faqs?.length) return null
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.question || f[0], acceptedAnswer: { '@type': 'Answer', text: f.answer || f[1] } })) }
}
export function orgLd(s) {
  return {
    '@context': 'https://schema.org', '@type': 'EducationalOrganization', '@id': SITE_URL + '/#org', name: s.businessName, url: SITE_URL,
    logo: `${SITE_URL}/logo/icon-512.png`, image: `${SITE_URL}/logo/icon-512.png`, description: s.seoDescription,
    email: s.email, telephone: /^\d{10}$/.test(String(s.phone).replace(/\D/g, '')) ? '+91' + String(s.phone).replace(/\D/g, '') : s.phone, sameAs: [s.instagram, s.facebook, s.youtube].filter(Boolean),
    areaServed: ['India', 'Singapore', 'Australia', 'United Arab Emirates', 'United States', 'United Kingdom'],
  }
}
export const readingTime = text => Math.max(1, Math.round(String(text || '').split(/\s+/).length / 200))
