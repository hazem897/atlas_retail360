'use client'

import { ShieldCheck } from 'lucide-react'

import Logo from '@/components/shared/Logo'
import { useLocale } from '@/contexts/LocaleContext'
import ForgotPasswordForm from '@/views/pages/auth/forgot-password/forgot-password-form'

export default function ForgotPasswordPage() {
  const { t } = useLocale()

  return (
    <div className='relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A1624] px-4 py-12 sm:px-6 lg:px-8'>
      {/* Background Animated Gradient Blobs */}
      <div className='absolute -top-40 -left-40 size-96 rounded-full bg-[#0D9488]/20 blur-3xl pointer-events-none animate-pulse' />
      <div className='absolute -bottom-40 -right-40 size-96 rounded-full bg-[#F59E0B]/15 blur-3xl pointer-events-none animate-pulse' />
      <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] rounded-full bg-radial from-[#12304A]/60 via-transparent to-transparent pointer-events-none' />

      <div className='z-10 w-full max-w-md'>
        {/* Card Glassmorphism */}
        <div className='relative rounded-3xl border border-slate-700/60 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10 transition-all duration-300 hover:border-slate-600/80'>
          {/* Header */}
          <div className='mb-8 flex flex-col items-center text-center'>
            <Logo showSlogan={true} light={true} className='mb-4' />

            <div className='inline-flex items-center gap-1.5 rounded-full bg-[#0D9488]/15 border border-[#0D9488]/30 px-3.5 py-1 text-xs font-semibold text-[#0D9488] shadow-sm'>
              <ShieldCheck className='size-3.5' />
              <span>{t('Récupération Sécurisée')}</span>
            </div>

            <h2 className='mt-4 text-2xl font-extrabold tracking-tight text-white'>
              {t('Mot de passe oublié ?')}
            </h2>
            <p className='mt-1.5 text-xs text-slate-400 max-w-xs'>
              {t("Saisissez l'adresse e-mail de votre compte pour recevoir un lien de réinitialisation.")}
            </p>
          </div>

          <ForgotPasswordForm />
        </div>
      </div>
    </div>
  )
}
