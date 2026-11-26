import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { verifySessionToken } from '@/lib/auth'

export default async function RootPage() {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('atlas_session')?.value

  if (!sessionToken || !verifySessionToken(sessionToken)) {
    redirect('/login')
  }

  redirect('/home')
}
