import path from 'path'
import { DATA_DIR } from './dataDir'

// Resumes are personal data: kept outside public/ and only served to a signed-in admin.
export const RESUME_DIR = path.join(DATA_DIR, 'resumes')
export const RESUME_MAX = 5 * 1024 * 1024
export const APPLICATION_STATUSES = ['new', 'reviewed', 'shortlisted', 'not suitable']

// Real file type from the first bytes; the browser's file name only separates .docx from other zips.
export function resumeKind(buf, fileName = '') {
  if (buf.toString('ascii', 0, 5) === '%PDF-') return 'pdf'
  if (buf.length > 4 && buf.readUInt32BE(0) === 0xd0cf11e0) return 'doc'
  if (buf.length > 4 && buf.readUInt32BE(0) === 0x504b0304 && buf.includes('word/') && /\.docx$/i.test(fileName)) return 'docx'
  return null
}
