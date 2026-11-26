'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Lock, Mail, Loader2, AlertCircle, ArrowRight } from 'lucide-react'

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isVisible, setIsVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setError(data.message || 'Identifiants invalides ou accès non autorisé.')
        setLoading(false)
        return
      }

      if (data.requiresOtp) {
        router.push(`/two-steps?email=${encodeURIComponent(data.email)}`)
      }
    } catch (err) {
      setError('Erreur de connexion au serveur d\'authentification.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      {error && (
        <div className='flex items-center gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm font-medium text-rose-400 animate-in fade-in duration-300'>
          <AlertCircle className='size-5 shrink-0 text-rose-400' />
          <span>{error}</span>
        </div>
      )}

      {/* Email Input */}
      <div className='space-y-2 text-left'>
        <label
          htmlFor='email'
          className='block text-xs font-bold tracking-wider uppercase text-slate-300'
        >
          Adresse Email Administrateur
        </label>
        <div className='relative flex items-center group'>
          <Mail className='pointer-events-none absolute left-3.5 size-5 text-slate-400 group-focus-within:text-[#0D9488] transition-colors duration-200' />
          <input
            id='email'
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='nom@exemple.com'
            className='w-full rounded-xl border border-slate-700/80 bg-slate-900/60 py-3 pr-4 pl-11 text-sm text-white placeholder:text-slate-500 focus:border-[#0D9488] focus:bg-slate-900 focus:ring-4 focus:ring-[#0D9488]/20 focus:outline-none transition-all duration-200 shadow-inner'
          />
        </div>
      </div>

      {/* Password Input */}
      <div className='space-y-2 text-left'>
        <div className='flex items-center justify-between'>
          <label
            htmlFor='password'
            className='block text-xs font-bold tracking-wider uppercase text-slate-300'
          >
            Mot de passe
          </label>
          <a
            href='/forgot-password'
            className='text-xs font-semibold text-[#0D9488] hover:text-[#0D9488]/80 hover:underline transition-colors'
          >
            Mot de passe oublié ?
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
            placeholder='••••••••••••'
            className='w-full rounded-xl border border-slate-700/80 bg-slate-900/60 py-3 pr-11 pl-11 text-sm text-white placeholder:text-slate-500 focus:border-[#0D9488] focus:bg-slate-900 focus:ring-4 focus:ring-[#0D9488]/20 focus:outline-none transition-all duration-200 shadow-inner'
          />
          <button
            type='button'
            onClick={() => setIsVisible(!isVisible)}
            className='absolute right-3.5 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer p-1 rounded-md'
            tabIndex={-1}
          >
            {isVisible ? <EyeOff className='size-5' /> : <Eye className='size-5' />}
            <span className='sr-only'>{isVisible ? 'Masquer' : 'Afficher'}</span>
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type='submit'
        disabled={loading}
        className='group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#12304A] via-[#0D9488] to-[#12304A] bg-[length:200%_auto] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D9488]/25 hover:bg-[position:right_center] focus:ring-4 focus:ring-[#0D9488]/30 focus:outline-none disabled:opacity-60 transition-all duration-300 cursor-pointer active:scale-[0.99]'
      >
        {loading ? (
          <>
            <Loader2 className='size-5 animate-spin' />
            <span>Vérification sécurisée...</span>
          </>
        ) : (
          <>
            <span>Se connecter</span>
            <ArrowRight className='size-4 group-hover:translate-x-1 transition-transform duration-200' />
          </>
        )}
      </button>
    </form>
  )
}
