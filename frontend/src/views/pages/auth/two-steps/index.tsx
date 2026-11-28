'use client'

import { Suspense } from 'react'

import { useSearchParams } from 'next/navigation'

import { KeyRound } from 'lucide-react'

import Logo from '@/components/shared/Logo'
import { useLocale } from '@/contexts/LocaleContext'
import TwoStepsForm from '@/views/pages/auth/two-steps/two-steps-form'

function TwoStepsContent() {
  const { t } = useLocale()
  const searchParams = useSearchParams()
  const emailParam = searchParams.get('email') || ''

  return (
    <div className='relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A1624] px-4 py-12 sm:px-6 lg:px-8'>
      {/* Background Animated Gradient Blobs */}
      <div className='absolute -top-40 -right-40 size-96 rounded-full bg-[#0D9488]/20 blur-3xl pointer-events-none animate-pulse' />
      <div className='absolute -bottom-40 -left-40 size-96 rounded-full bg-[#F59E0B]/15 blur-3xl pointer-events-none animate-pulse' />
      <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] rounded-full bg-radial from-[#12304A]/60 via-transparent to-transparent pointer-events-none' />

      <div className='z-10 w-full max-w-md'>
        <div className='relative rounded-3xl border border-slate-700/60 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10 transition-all duration-300'>
          <div className='mb-8 flex flex-col items-center text-center'>
            <Logo showSlogan={true} light={true} className='mb-4' />
            <div className='inline-flex items-center gap-1.5 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/30 px-3.5 py-1 text-xs font-semibold text-[#F59E0B] shadow-sm'>
              <KeyRound className='size-3.5' />
              <span>{t('Double Authentification (2FA)')}</span>
            </div>
            <h2 className='mt-4 text-2xl font-extrabold tracking-tight text-white'>
              {t('Vérification de Sécurité')}
            </h2>
            <p className='mt-1.5 text-xs text-slate-400'>
              {t("Un code de sécurité à 6 chiffres a été envoyé à l'adresse :")}
            </p>
            <div className='mt-2 font-mono font-semibold text-[#0D9488] bg-slate-950/70 px-4 py-1.5 rounded-lg text-xs border border-slate-800 shadow-inner'>
              {emailParam || t('votre adresse email')}
            </div>
          </div>

          <TwoStepsForm />
        </div>
      </div>
    </div>
  )
}

export default function TwoSteps() {
  const { t } = useLocale()

  return (
    <Suspense
      fallback={
        <div className='min-h-screen bg-[#0A1624] flex items-center justify-center text-slate-400'>
          {t('Chargement de la vérification 2FA...')}
        </div>
      }
    >
      <TwoStepsContent />
    </Suspense>
  )
}
