'use client'

import { Suspense, useEffect } from 'react'
import type { ReactNode } from 'react'
import { AdminProvider } from '@/contexts/AdminContext'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import { SidebarInset } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'

export default function PagesClientLayout({ children }: Readonly<{ children: ReactNode }>) {
  useEffect(() => {
    // Événement déclenché lorsque l'utilisateur quitte le site / ferme l'onglet
    const handleBeforeUnload = () => {
      // Déconnecte la session via sendBeacon pour garantir la destruction même à la fermeture
      navigator.sendBeacon('/api/auth/logout')
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])

  return (
    <AdminProvider>
      <div className='flex h-full w-full min-w-0 bg-[#F4F6F8]'>
        <Suspense>
          <Sidebar />
        </Suspense>
        <SidebarInset className='flex flex-1 flex-col bg-[#F4F6F8]'>
          <Header />
          <main className='mx-auto size-full max-w-360 flex-1 px-4 py-6 sm:px-6 bg-[#F4F6F8]'>{children}</main>
          <Toaster />
          <Footer />
        </SidebarInset>
      </div>
    </AdminProvider>
  )
}
