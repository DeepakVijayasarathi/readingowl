import { redirect } from 'next/navigation'
import { isAuthed } from '@/lib/auth'

export const dynamic = 'force-dynamic'
export default async function Panel({ children }) {
  if (!(await isAuthed())) redirect('/admin/login')
  return children
}
