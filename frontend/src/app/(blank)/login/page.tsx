import type { Metadata } from 'next'

import LoginView from '@/views/pages/auth/login'

export const metadata: Metadata = {
  title: 'Connexion | Atlas Retail 360',
  description: 'Connectez-vous à votre espace Atlas Retail 360.',
}

export default function LoginPage() {
  return <LoginView />
}
