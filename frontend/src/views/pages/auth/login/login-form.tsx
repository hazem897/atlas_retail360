'use client'

import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Lock, Mail, Loader2, AlertCircle, ArrowRight } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'

export default function LoginForm() {
  const { t } = useLocale()
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isVisible, setIsVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (params.get('error') === 'backend-unavailable') {
      setError(t('Le backend ou PostgreSQL est momentanément indisponible. Réessayez dans quelques instants.'))
    }

    if (params.get('expired') === '1') {
      setError(t('Votre session a expiré pour inactivité. Veuillez vous reconnecter.'))
    }

    if (params.get('reset') === 'success') {
      setSuccessMessage(t('Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter.'))
    }
  }, [t])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || t('Identifiants invalides ou accès non autorisé.'))
        setLoading(false)

        return
      }

      if (data.requiresOtp) {
        router.push(`/two-steps?email=${encodeURIComponent(data.email)}`)
      }
    } catch {
      setError(t("Erreur de connexion au serveur d'authentification."))
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-5'>
      {error && (
        <div className='flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm font-medium text-rose-400 animate-in fade-in duration-300'>
          <AlertCircle className='size-5 shrink-0 text-rose-400' />
          <span>{error}</span>
        </div>
      )}

      {successMessage && !error && (
        <div className='flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-300 animate-in fade-in duration-300'>
          <AlertCircle className='size-5 shrink-0 text-emerald-400 rotate-180' />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Email Input */}
      <div className='space-y-2.5 text-left'>
        <label
          htmlFor='email'
          className='block text-xs font-semibold tracking-wide text-slate-300'
        >
          {t('Adresse e-mail')}
        </label>
        <div className='relative flex items-center group'>
          <Mail className='pointer-events-none absolute left-3.5 size-5 text-slate-400 group-focus-within:text-[#0D9488] transition-colors duration-200' />
          <input
            id='email'
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('nom@exemple.com')}
            autoComplete='username'
            className='w-full rounded-xl border border-slate-700/80 bg-slate-950/45 py-3.5 pr-4 pl-11 text-sm text-white placeholder:text-slate-500 shadow-inner transition-all duration-200 focus:border-teal-400/70 focus:bg-slate-950/70 focus:ring-4 focus:ring-[#0D9488]/15 focus:outline-none'
          />
        </div>
      </div>

      {/* Password Input */}
      <div className='space-y-2.5 text-left'>
        <div className='flex items-center justify-between'>
          <label
            htmlFor='password'
            className='block text-xs font-semibold tracking-wide text-slate-300'
          >
            {t('Mot de passe')}
          </label>
          <a
            href='/forgot-password'
            className='text-xs font-semibold text-teal-300 transition-colors hover:text-teal-200 hover:underline'
          >
            {t('Mot de passe oublié ?')}
          </a>
        </div>
        <div className='relative flex items-center group'>
          <Lock className='pointer-events-none absolute left-3.5 size-5 text-slate-400 group-focus-within:text-[#0D9488] transition-colors duration-200' />
          <input
            id='password'
            type={isVisible ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('••••••••••••')}
            autoComplete='current-password'
            className='w-full rounded-xl border border-slate-700/80 bg-slate-950/45 py-3.5 pr-11 pl-11 text-sm text-white placeholder:text-slate-500 shadow-inner transition-all duration-200 focus:border-teal-400/70 focus:bg-slate-950/70 focus:ring-4 focus:ring-[#0D9488]/15 focus:outline-none'
          />
          <button
            type='button'
            onClick={() => setIsVisible(!isVisible)}
            aria-label={t(isVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe')}
            className='absolute right-3.5 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400'
          >
            {isVisible ? <EyeOff className='size-5' /> : <Eye className='size-5' />}
            <span className='sr-only'>{t(isVisible ? 'Masquer' : 'Afficher')}</span>
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type='submit'
        disabled={loading}
        className='group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#0D9488] via-[#12a899] to-[#08796f] py-3.5 text-sm font-bold text-white shadow-[0_12px_30px_-12px_rgba(13,148,136,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(13,148,136,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 disabled:translate-y-0 disabled:opacity-60'
      >
        {loading ? (
          <>
            <Loader2 className='size-5 animate-spin' />
            <span>{t('Vérification sécurisée...')}</span>
          </>
        ) : (
          <>
            <span>{t('Se connecter')}</span>
            <ArrowRight className='size-4 group-hover:translate-x-1 transition-transform duration-200' />
          </>
        )}
      </button>
    </form>
  )
}
