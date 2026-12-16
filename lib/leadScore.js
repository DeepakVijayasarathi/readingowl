// Rule-based lead qualifier. Every point has a reason the admin can read. No AI, no external calls.
const YES = /^(yes|y|true)$/i

export function qualify(l) {
  let score = 0
  const reasons = []
  const add = (n, why) => { score += n; reasons.push(why) }
  if (String(l.phone || '').replace(/\D/g, '').length >= 10) add(25, 'Phone number given')
  if (l.email) add(5, 'Email given')
  const age = parseFloat(String(l.childAge || '').match(/\d+(\.\d+)?/)?.[0])
  if (age >= 3.5 && age <= 12) add(25, 'Child is in our age range')
  if (YES.test(l.wantsCall || '')) add(25, 'Wants a call within 24 hours')
  if (YES.test(l.willInvest || '')) add(15, 'Ready to invest in classes')
  if (/phonics|gramm|read|demo|spell/i.test(`${l.intent || ''} ${l.message || ''}`)) add(10, 'Asked about phonics, grammar or a demo')
  if (/^no$/i.test(l.willInvest || '')) add(-20, 'Not ready to invest')
  if (age && (age < 3 || age > 14)) add(-25, 'Child is outside our age range')
  score = Math.max(0, Math.min(100, score))
  return { score, tier: score >= 70 ? 'hot' : score >= 45 ? 'warm' : 'cold', reasons }
}

const FOLLOW_IN_DAYS = { hot: 0, warm: 1, cold: 3 }
export function automate(lead, now = Date.now()) {
  const q = qualify(lead)
  return { ...q, followUp: new Date(now + FOLLOW_IN_DAYS[q.tier] * 864e5).toISOString().slice(0, 10) }
}
