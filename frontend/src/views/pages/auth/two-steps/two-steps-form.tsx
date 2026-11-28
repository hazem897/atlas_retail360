'use client'

import { useState, useEffect } from 'react'

import { useSearchParams } from 'next/navigation'
import { Loader2, AlertCircle, RefreshCw, CheckCircle2, ArrowRight } from 'lucide-react'

import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'
import { useLocale } from '@/contexts/LocaleContext'

export default function TwoStepsForm() {
  const { t } = useLocale()
  const searchParams = useSearchParams()
  const emailParam = searchParams.get('email') || ''

  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(90) // 1 minute 30 secondes (90s)

  useEffect(() => {
    if (timeLeft <= 0) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60

    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const verifyCode = async (codeToVerify: string) => {
    if (codeToVerify.length !== 6 || loading) return

    setError(null)
    setLoading(true)

    try {
      const res = await apiFetch('/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailParam, otp: codeToVerify }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || t('Code invalide ou expiré.'))
        setLoading(false)

        return
      }

      const sessionResponse = await apiFetch('/auth/me', { cache: 'no-store' })
      const sessionData = await sessionResponse.json()

      if (!sessionResponse.ok || !sessionData.authenticated) {
        setError(t('Code accepté, mais la session n’a pas pu être confirmée. Réessayez la connexion.'))
        setLoading(false)

        return
      }

      window.sessionStorage.setItem(TAB_SESSION_KEY, 'true')
      window.location.replace('/home')
    } catch {
      setError(t('Erreur de validation du code OTP.'))
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (otp.length !== 6) {
      setError(t('Veuillez saisir un code OTP complet à 6 chiffres.'))

      return
    }

    await verifyCode(otp)
  }

  const handleOtpChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 6)

    setOtp(cleaned)

    if (cleaned.length === 6 && !loading) {
      verifyCode(cleaned)
    }
  }

  const handleResend = async () => {
    setError(null)
    setSuccessMsg(null)
    setResending(true)

    try {
      const res = await apiFetch('/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailParam }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || t('Impossible de renvoyer le code pour le moment.'))
        setResending(false)

        return
      }

      setSuccessMsg(t('Un nouveau code OTP a été envoyé à votre adresse email.'))
      setTimeLeft(90)
      setResending(false)
    } catch {
      setError(t('Erreur lors de la demande de renvoi.'))
      setResending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {error && (
        <div className='flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3.5 text-sm font-medium text-rose-400 animate-in fade-in duration-300'>
          <AlertCircle className='size-5 shrink-0 text-rose-400' />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className='flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3.5 text-sm font-medium text-emerald-400 animate-in fade-in duration-300'>
          <CheckCircle2 className='size-5 shrink-0 text-emerald-400' />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Saisie OTP à 6 chiffres */}
      <div className='space-y-2 text-center'>
        <label
          htmlFor='otpCode'
          className='block text-xs font-bold tracking-wider uppercase text-slate-300'
        >
          {t('Saisissez le code à 6 chiffres reçu par email')}
        </label>
        <input
          id='otpCode'
          type='text'
          maxLength={6}
          autoFocus
          value={otp}
          onChange={(e) => handleOtpChange(e.target.value)}
          placeholder={t('••••••')}
          className='mx-auto w-56 text-center text-3xl font-extrabold tracking-widest text-[#0D9488] rounded-2xl border-2 border-slate-700 bg-slate-950/80 py-3.5 focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/20 focus:outline-none transition-all shadow-inner'
        />
      </div>

      {/* Compte à rebours */}
      <div className='flex items-center justify-center gap-2 text-xs text-slate-400'>
        <span>{t('Code valide encore :')}</span>
        <span
          className={`font-mono font-bold text-sm ${
            timeLeft < 60 ? 'text-rose-400 animate-pulse' : 'text-[#F59E0B]'
          }`}
        >
          {formatTime(timeLeft)}
        </span>
      </div>

      {/* Submit Button */}
      <button
        type='submit'
        disabled={loading || otp.length !== 6 || timeLeft <= 0}
        className='group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#12304A] via-[#0D9488] to-[#12304A] bg-[length:200%_auto] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D9488]/25 hover:bg-[position:right_center] focus:ring-4 focus:ring-[#0D9488]/30 focus:outline-none disabled:opacity-50 transition-all duration-300 cursor-pointer active:scale-[0.99]'
      >
        {loading ? (
          <>
            <Loader2 className='size-5 animate-spin' />
            <span>{t("Vérification de l'OTP...")}</span>
          </>
        ) : (
          <>
            <span>{t('Vérifier le code')}</span>
            <ArrowRight className='size-4 group-hover:translate-x-1 transition-transform duration-200' />
          </>
        )}
      </button>

      {/* Bouton Renvoyer le code */}
      <div className='pt-2 text-center'>
        <button
          type='button'
          onClick={handleResend}
          disabled={resending}
          className='inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] hover:text-[#0D9488]/80 hover:underline cursor-pointer disabled:opacity-50 transition-colors'
        >
          <RefreshCw className={`size-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>{t('Renvoyer un nouveau code')}</span>
        </button>
      </div>
    </form>
  )
}
