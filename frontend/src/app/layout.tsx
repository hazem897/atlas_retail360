import type { ReactNode } from 'react'

import type { Metadata } from 'next'
import { NuqsAdapter } from 'nuqs/adapters/next/app'

import Providers from '@/components/Providers'
import { TooltipProvider } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import './globals.css'
import ScrollToTop from '@/components/layout/ScrollToTop'
import SessionTimeout from '@/components/SessionTimeout'

export const metadata: Metadata = {
  title: 'Atlas Retail 360 - Plateforme Décisionnelle & E-Commerce',
  description:
    'Solution de Business Intelligence et de pilotage stratégique pour Atlas Retail 360 - Sport. Plus loin ensemble.',
  icons: {
    icon: [
      { url: '/images/atlas-logo.png', sizes: 'any' },
      { url: '/favicon.ico' }
    ],
    apple: '/images/atlas-logo.png'
  }
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang='fr' className='light' style={{ colorScheme: 'light' }} suppressHydrationWarning>
      <body className={cn('min-h-screen bg-[#F4F6F8] font-sans text-[#111827] antialiased')}>
        <NuqsAdapter>
          <Providers>
            <TooltipProvider>
              <SessionTimeout />
              {children}
              <ScrollToTop />
            </TooltipProvider>
          </Providers>
        </NuqsAdapter>
      </body>
    </html>
  )
}
