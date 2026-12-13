import { redirect } from 'next/navigation'
import { isAuthed } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export default function Panel({ children }) {
  if (!isAuthed()) redirect('/admin/login')
  return children
}
