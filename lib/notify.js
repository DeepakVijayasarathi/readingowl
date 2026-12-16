// Instant new-enquiry alerts. Both channels are optional and configured with environment variables:
//   Email:   SMTP_HOST, SMTP_PORT (587), SMTP_USER, SMTP_PASS, optional LEAD_NOTIFY_EMAIL (defaults to the site email)
//   Webhook: LEAD_WEBHOOK_URL (Slack / Discord / Make / Zapier compatible)
// Failures are logged and never block the visitor's form submission.
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

export function leadText(l) {
  return [
    `New enquiry from ${l.name}`,
    l.phone && `Phone/WhatsApp: ${l.phone}`, l.email && `Email: ${l.email}`,
    (l.country || l.geoName) && `Country: ${l.country || l.geoName}`, l.childAge && `Child age: ${l.childAge}`,
    l.message && `Message: ${l.message}`,
    l.intent && `Interest: ${l.intent}`,
    l.page && `Submitted on: ${l.page}`, l.landing && `Arrived on: ${l.landing}`, l.src && `Source: ${l.src}${l.eng ? ' (' + l.eng + ')' : ''}`,
  ].filter(Boolean).join('\n')
}

export async function notifyLead(lead, settings, siteUrl) {
  const text = leadText(lead) + `\n\nOpen in admin: ${siteUrl}/admin#leads`
  const jobs = []
  if (process.env.LEAD_WEBHOOK_URL) {
    jobs.push(fetch(process.env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, content: text }), signal: AbortSignal.timeout(6000) }))
  }
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    jobs.push((async () => {
      const nodemailer = (await import('nodemailer')).default
      const port = Number(process.env.SMTP_PORT) || 587
      const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }, connectionTimeout: 8000 })
      const to = process.env.LEAD_NOTIFY_EMAIL || settings.email
      await t.sendMail({ from: `"${settings.businessName}" <${process.env.SMTP_USER}>`, to, replyTo: lead.email || undefined, subject: `New enquiry: ${lead.name}${lead.country ? ' (' + lead.country + ')' : ''}`, text,
        html: `<p>${esc(text).replace(/\n/g, '<br>')}</p>` })
    })())
  }
  const r = await Promise.allSettled(jobs)
  r.filter(x => x.status === 'rejected').forEach(x => console.error('[lead notify]', x.reason?.message || x.reason))
}
