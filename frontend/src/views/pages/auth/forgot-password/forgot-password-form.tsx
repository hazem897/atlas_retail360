'use client'

import { useState } from 'react'

import Link from 'next/link'
import { Mail, Loader2, AlertCircle, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'

export default function ForgotPasswordForm() {
  const { t } = useLocale()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      const res = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || t('Impossible d envoyer l email pour le moment.'))
        setLoading(false)

        return
      }

      setSuccess(data.message || t('Un email sécurisé contenant un lien de réinitialisation vous a été envoyé.'))
      setEmail('')
    } catch {
      setError(t('Erreur lors de la communication avec le serveur.'))
    } finally {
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
        <div className='flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-300 animate-in fade-in duration-300 leading-relaxed'>
          <CheckCircle2 className='size-5 shrink-0 text-emerald-400 mt-0.5' />
          <div>
            <p className='font-bold text-white'>{t('Email envoyé avec succès !')}</p>
            <p className='mt-1'>{success}</p>
          </div>
        </div>
      )}

      {/* Email Input */}
      <div className='space-y-2 text-left'>
        <label
          htmlFor='email'
          className='block text-xs font-bold tracking-wider uppercase text-slate-300'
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
            className='w-full rounded-xl border border-slate-700/80 bg-slate-900/60 py-3 pr-4 pl-11 text-sm text-white placeholder:text-slate-500 focus:border-[#0D9488] focus:bg-slate-900 focus:ring-4 focus:ring-[#0D9488]/20 focus:outline-none transition-all duration-200 shadow-inner'
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type='submit'
        disabled={loading}
        className='group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#12304A] via-[#0D9488] to-[#12304A] bg-[length:200%_auto] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D9488]/25 hover:bg-[position:right_center] focus:ring-4 focus:ring-[#0D9488]/30 focus:outline-none disabled:opacity-50 transition-all duration-300 cursor-pointer active:scale-[0.99]'
      >
        {loading ? (
          <>
            <Loader2 className='size-5 animate-spin' />
            <span>{t('Envoi du lien en cours...')}</span>
          </>
        ) : (
          <>
            <span>{t('Envoyer le lien de réinitialisation')}</span>
            <ArrowRight className='size-4 group-hover:translate-x-1 transition-transform duration-200' />
          </>
        )}
      </button>

      {/* Retour Login */}
      <div className='pt-2 text-center'>
        <Link
          href='/login'
          className='inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors'
        >
          <ArrowLeft className='size-3.5' />
          <span>{t('Retour à la page de connexion')}</span>
        </Link>
      </div>
    </form>
  )
}
