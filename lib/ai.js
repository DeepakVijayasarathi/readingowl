// Hetzner Inference API (OpenAI-compatible). Server only: the token must never reach the browser.
const BASE = () => (process.env.HETZNER_AI_URL || 'https://inference.hetzner.com/v1').replace(/\/$/, '')

async function call(path, body) {
  const token = process.env.HETZNER_AI_TOKEN
  if (!token) throw new Error('AI is not set up. Add HETZNER_AI_TOKEN to .env.local and restart the server.')
  const send = () => fetch(BASE() + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  })
  // A dropped or slow connection usually works the second time. A request that ran out of time is not repeated.
  const r = await send()
    .catch(e => { if (e.name === 'TimeoutError') throw e; return send() })
    .catch(e => { console.error('[ai]', e.cause?.code || e.name); throw new Error('Could not reach the AI service. Please try again.') })
  if (!r.ok) throw new Error(r.status === 401 ? 'Hetzner rejected the AI token.' : `AI request failed (${r.status}).`)
  return r.json()
}

let firstModel
async function model() {
  if (process.env.HETZNER_AI_MODEL) return process.env.HETZNER_AI_MODEL
  firstModel ||= (await call('/models')).data?.map(m => m.id).find(id => !/embed/i.test(id))
  if (!firstModel) throw new Error('No AI model is available. Set HETZNER_AI_MODEL.')
  return firstModel
}

export async function chat(system, user) {
  const d = await call('/chat/completions', { model: await model(), messages: [{ role: 'system', content: system }, { role: 'user', content: user }] })
  const text = d.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
  if (!text) throw new Error('The AI returned an empty answer. Please try again.')
  return text
}
