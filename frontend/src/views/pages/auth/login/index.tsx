'use client'

import { ShieldCheck } from 'lucide-react'

import Logo from '@/components/shared/Logo'
import { useLocale } from '@/contexts/LocaleContext'
import LoginForm from '@/views/pages/auth/login/login-form'

const Login = () => {
  const { t } = useLocale()

  return (
    <main className='login-page relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-6'>
      <div aria-hidden='true' className='login-grid pointer-events-none absolute inset-0' />
      <div aria-hidden='true' className='login-orb login-orb-teal pointer-events-none absolute' />
      <div aria-hidden='true' className='login-orb login-orb-gold pointer-events-none absolute' />

      <section className='login-card-enter relative z-10 w-full max-w-[460px]'>
        <div className='relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0e1a2c]/90 p-7 shadow-[0_32px_100px_-32px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:p-10'>
          <div aria-hidden='true' className='absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#0D9488]/80 to-transparent' />

          <header className='mb-8 flex flex-col items-center text-center'>
            <Logo showSlogan light className='mb-7' />

            <div className='inline-flex items-center gap-2 rounded-full border border-[#0D9488]/25 bg-[#0D9488]/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-teal-300'>
              <ShieldCheck className='size-3.5' />
              <span>{t('Connexion sécurisée · Vérification en deux étapes')}</span>
            </div>

            <h1 className='mt-6 text-[27px] font-bold tracking-tight text-white sm:text-3xl'>
              {t('Bienvenue sur votre espace')}
            </h1>
            <p className='mt-2 max-w-sm text-sm leading-6 text-slate-400'>
              {t('Connectez-vous pour accéder à votre espace Atlas Retail 360.')}
            </p>
          </header>

          <LoginForm />

          <footer className='mt-7 border-t border-white/[0.08] pt-5 text-center text-xs text-slate-500'>
            <span className='inline-flex items-center gap-2'>
              <span className='size-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)]' />
              {t('Vos données sont protégées et chiffrées')}
            </span>
          </footer>
        </div>
      </section>
    </main>
  )
}

export default Login
