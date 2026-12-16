// Sends leads to a Google Sheet through an Apps Script web app (see scripts/google-sheet-sync.gs).
export const googleReady = () => !!(process.env.GOOGLE_SHEET_WEBHOOK_URL && process.env.GOOGLE_SHEET_SECRET)

export async function syncLeads(leads) {
  if (!googleReady() || !leads.length) return false
  const r = await fetch(process.env.GOOGLE_SHEET_WEBHOOK_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: process.env.GOOGLE_SHEET_SECRET, leads }),
    signal: AbortSignal.timeout(30000),
  })
  const d = await r.json().catch(() => null)
  if (!d?.ok) throw new Error(d?.error || `Google Sheet sync failed (${r.status})`)
  return true
}
