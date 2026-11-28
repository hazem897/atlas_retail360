'use client'

import { Suspense } from 'react'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { useRouter } from 'next/navigation'

import { useLocale } from '@/contexts/LocaleContext'
import { AdminProvider } from '@/contexts/AdminContext'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import { SidebarInset } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'

export default function PagesClientLayout({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter()
  const { t } = useLocale()
  const [tabSessionReady, setTabSessionReady] = useState(false)
  const [logoutFailed, setLogoutFailed] = useState(false)

  useEffect(() => {
    let cancelled = false

    const checkTabSession = async () => {
      if (window.sessionStorage.getItem(TAB_SESSION_KEY)) {
        setTabSessionReady(true)

        return
      }

      const response = await apiFetch('/auth/logout', { method: 'POST' })
      const result: { success?: boolean } = await response.json()

      if (!response.ok || !result.success) {
        throw new Error('Impossible de fermer la session précédente.')
      }

      if (!cancelled) router.replace('/login')
    }

    void checkTabSession().catch(() => {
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

  if (!tabSessionReady) {
    return <main className='min-h-svh' aria-label={t('Vérification de la session')} />
  }

  return (
    <AdminProvider>
      <div className='flex min-h-svh w-full min-w-0 bg-background'>
        <Suspense>
          <Sidebar />
        </Suspense>
        <SidebarInset className='flex min-h-svh min-w-0 flex-1 flex-col bg-background'>
          <Header />
          <main className='mx-auto w-full max-w-[90rem] min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8'>{children}</main>
          <Toaster />
          <Footer />
        </SidebarInset>
      </div>
    </AdminProvider>
  )
}
