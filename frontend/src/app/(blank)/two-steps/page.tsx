import type { Metadata } from 'next'

import TwoStepsView from '@/views/pages/auth/two-steps'

export const metadata: Metadata = {
  title: 'Vérification 2FA Sécurisée | Atlas Retail 360',
  description: 'Vérification de code OTP à deux facteurs pour les administrateurs Atlas Retail 360',
}

export default function TwoStepsPage() {
  return <TwoStepsView />
}
