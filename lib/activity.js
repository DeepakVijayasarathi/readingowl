import fs from 'fs/promises'
import path from 'path'
import { DATA_DIR } from './dataDir'

const FILE = path.join(DATA_DIR, 'activity.json')
const CAP = 500
let chain = Promise.resolve()

async function load() {
  try { const a = JSON.parse(await fs.readFile(FILE, 'utf8')); return Array.isArray(a) ? a : [] } catch { return [] }
}

// Appends one entry (newest last), keeps the last 500. Never throws. Never pass secrets in `text`.
export function logActivity(type, text) {
  chain = chain.then(async () => {
    try {
      const list = await load()
      list.push({ at: new Date().toISOString(), type: String(type).slice(0, 40), text: String(text).slice(0, 300) })
      await fs.mkdir(DATA_DIR, { recursive: true })
      const tmp = FILE + '.tmp'
      await fs.writeFile(tmp, JSON.stringify(list.slice(-CAP), null, 2))
      await fs.rename(tmp, FILE)
    } catch {}
  }).catch(() => {})
  return chain
}

// Newest first.
export async function listActivity(limit = CAP) {
  try { return (await load()).slice(-limit).reverse() } catch { return [] }
}
