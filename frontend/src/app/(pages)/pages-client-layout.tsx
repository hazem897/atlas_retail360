'use client'

import { Suspense } from 'react'
import type { ReactNode } from 'react'

import { AdminProvider } from '@/contexts/AdminContext'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'
import { SidebarInset } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'

export default function PagesClientLayout({ children }: Readonly<{ children: ReactNode }>) {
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
