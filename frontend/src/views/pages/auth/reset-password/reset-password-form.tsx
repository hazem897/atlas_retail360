'use client'

import { useState } from 'react'

import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Lock, Eye, EyeOff, Loader2, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'

export default function ResetPasswordForm() {
  const { t } = useLocale()
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token') || ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isVisible, setIsVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!token) {
      setError(t('Jeton de réinitialisation manquant dans l URL.'))

      return
    }

    if (newPassword !== confirmPassword) {
      setError(t('Les deux mots de passe ne correspondent pas.'))

      return
    }

    if (newPassword.length < 8) {
      setError(t('Le mot de passe doit comporter au moins 8 caractères.'))

      return
    }

    setLoading(true)

    try {
      const res = await apiFetch('/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || t('Impossible de réinitialiser le mot de passe.'))
        setLoading(false)

        return
      }

      setSuccess(t('Votre mot de passe a été modifié avec succès. Redirection vers la page de connexion...'))
      setTimeout(() => {
        router.push('/login')
      }, 2500)
    } catch {
      setError(t('Erreur lors de la communication avec le serveur.'))
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {error && (
        <div className='flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3.5 text-xs font-semibold text-rose-400 animate-in fade-in duration-300'>
          <AlertCircle className='size-4 shrink-0 text-rose-400' />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className='flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-300 animate-in fade-in duration-300'>
          <CheckCircle2 className='size-5 shrink-0 text-emerald-400' />
          <span>{success}</span>
        </div>
      )}

      {/* New Password */}
      <div className='space-y-2 text-left'>
        <label
          htmlFor='newPassword'
          className='block text-xs font-bold tracking-wider uppercase text-slate-300'
        >
          {t('Nouveau Mot de Passe')}
        </label>
        <div className='relative flex items-center group'>
          <Lock className='pointer-events-none absolute left-3.5 size-5 text-slate-400 group-focus-within:text-[#0D9488] transition-colors duration-200' />
          <input
            id='newPassword'
            type={isVisible ? 'text' : 'password'}
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t('••••••••••••')}
            className='w-full rounded-xl border border-slate-700/80 bg-slate-900/60 py-3 pr-11 pl-11 text-sm text-white placeholder:text-slate-500 focus:border-[#0D9488] focus:bg-slate-900 focus:ring-4 focus:ring-[#0D9488]/20 focus:outline-none transition-all duration-200 shadow-inner'
          />
          <button
            type='button'
            onClick={() => setIsVisible(!isVisible)}
            className='absolute right-3.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer p-1'
            tabIndex={-1}
          >
            {isVisible ? <EyeOff className='size-5' /> : <Eye className='size-5' />}
          </button>
        </div>
      </div>

      {/* Confirm Password */}
      <div className='space-y-2 text-left'>
        <label
          htmlFor='confirmPassword'
          className='block text-xs font-bold tracking-wider uppercase text-slate-300'
        >
          {t('Confirmer le Nouveau Mot de Passe')}
        </label>
        <div className='relative flex items-center group'>
          <Lock className='pointer-events-none absolute left-3.5 size-5 text-slate-400 group-focus-within:text-[#0D9488] transition-colors duration-200' />
          <input
            id='confirmPassword'
            type={isVisible ? 'text' : 'password'}
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t('••••••••••••')}
            className='w-full rounded-xl border border-slate-700/80 bg-slate-900/60 py-3 pr-11 pl-11 text-sm text-white placeholder:text-slate-500 focus:border-[#0D9488] focus:bg-slate-900 focus:ring-4 focus:ring-[#0D9488]/20 focus:outline-none transition-all duration-200 shadow-inner'
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type='submit'
        disabled={loading || !!success}
        className='group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#12304A] via-[#0D9488] to-[#12304A] bg-[length:200%_auto] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D9488]/25 hover:bg-[position:right_center] focus:ring-4 focus:ring-[#0D9488]/30 focus:outline-none disabled:opacity-50 transition-all duration-300 cursor-pointer active:scale-[0.99]'
      >
        {loading ? (
          <>
            <Loader2 className='size-5 animate-spin' />
            <span>{t('Enregistrement...')}</span>
          </>
        ) : (
          <>
            <span>{t('Enregistrer le nouveau mot de passe')}</span>
            <ArrowRight className='size-4 group-hover:translate-x-1 transition-transform duration-200' />
          </>
        )}
      </button>

      <div className='pt-2 text-center'>
        <Link
          href='/login'
          className='text-xs font-bold text-slate-400 hover:text-white transition-colors'
        >
          {t('Retour à la page de connexion')}
        </Link>
      </div>
    </form>
  )
}
