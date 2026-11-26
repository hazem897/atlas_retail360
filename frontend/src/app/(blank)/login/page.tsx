import { Metadata } from 'next'
import LoginView from '@/views/pages/auth/login'

export const metadata: Metadata = {
  title: 'Connexion Administrateur | Atlas Retail 360',
  description: 'Portail sécurisé d\'administration et de Business Intelligence - Atlas Retail 360',
}

export default function LoginPage() {
  return <LoginView />
}
