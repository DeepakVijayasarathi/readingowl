// Plans come from the Meet to Manage store (prices are in INR). Other currencies are converted with daily exchange rates.
const PLANS_URL = 'https://api.meettomanage.cloud/t/readingowl/api/store/plans'
const RATES_URL = 'https://open.er-api.com/v6/latest/INR'

export const MARKETS = [
  { code: 'IN', name: 'India', cur: 'INR', locale: 'en-IN' },
  { code: 'SG', name: 'Singapore', cur: 'SGD', locale: 'en-SG' },
  { code: 'AU', name: 'Australia', cur: 'AUD', locale: 'en-AU' },
  { code: 'AE', name: 'Dubai & UAE', cur: 'AED', locale: 'en-AE' },
  { code: 'US', name: 'USA', cur: 'USD', locale: 'en-US' },
  { code: 'GB', name: 'United Kingdom', cur: 'GBP', locale: 'en-GB' },
]

export async function getPlans() {
  try {
    const r = await fetch(PLANS_URL, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) })
    if (!r.ok) return []
    const d = await r.json()
    return Array.isArray(d) ? d.filter(p => p && p.name && Number(p.price) > 0) : []
  } catch { return [] }
}

export async function getRates() {
  try {
    const r = await fetch(RATES_URL, { next: { revalidate: 43200 }, signal: AbortSignal.timeout(8000) })
    const d = await r.json()
    if (d.result !== 'success') return { INR: 1 }
    const out = { INR: 1 }
    for (const m of MARKETS) if (d.rates[m.cur]) out[m.cur] = d.rates[m.cur]
    return out
  } catch { return { INR: 1 } }
}
