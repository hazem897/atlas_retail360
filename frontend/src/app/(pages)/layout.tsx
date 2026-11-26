import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { verifySessionToken } from '@/lib/auth'
import PagesClientLayout from './pages-client-layout'

export default async function PagesLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('atlas_session')?.value

  // Vérification de sécurité SSR absolue : aucun affichage de Dashboard sans session valide
  if (!sessionToken) {
    redirect('/login')
  }

  const user = verifySessionToken(sessionToken)
  if (!user) {
    redirect('/login')
  }

  return <PagesClientLayout>{children}</PagesClientLayout>
}
