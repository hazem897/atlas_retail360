'use client'

import { useEffect, useState } from 'react'

import { useRouter } from 'next/navigation'

import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'

export default function RootPage() {
  const router = useRouter()
  const { t } = useLocale()
  const [logoutFailed, setLogoutFailed] = useState(false)

  useEffect(() => {
    let cancelled = false

    const continueToApp = async () => {
      if (window.sessionStorage.getItem(TAB_SESSION_KEY)) {
        router.replace('/home')

        return
      }

      const response = await apiFetch('/auth/logout', { method: 'POST' })
      const result: { success?: boolean } = await response.json()

      if (!response.ok || !result.success) {
        throw new Error('Impossible de fermer la session précédente.')
      }

      if (!cancelled) router.replace('/login')
    }

    void continueToApp().catch(() => {
      if (!cancelled) setLogoutFailed(true)
    })

    return () => {
      cancelled = true
    }
  }, [router])

  if (logoutFailed) {
    return (
      <main className='flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center'>
        <p role='alert'>{t('Impossible de fermer la session précédente. Vérifiez le serveur et réessayez.')}</p>
        <button
          type='button'
          onClick={() => window.location.reload()}
          className='rounded-md bg-primary px-4 py-2 text-primary-foreground'
        >
          {t('Réessayer')}
        </button>
      </main>
    )
  }

  return <main className='min-h-svh' aria-label={t('Ouverture de la session')} />
}
