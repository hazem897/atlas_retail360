'use client'

// React Imports
import type { ReactNode } from 'react'

import { usePathname } from 'next/navigation'

import ModeToggle from '@/components/layout/ModeToggle'
import LanguageDropdown from '@/components/shared/LanguageDropdown'

const BlankLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname()

  const isAuthFormPage = pathname
    .split('/')
    .some((segment) => segment === 'login' || segment === 'two-steps' || segment === 'forgot-password')

  return (
    <div className='h-full w-full'>
      {!isAuthFormPage && (
        <div className='fixed top-4 right-4 z-50 flex items-center gap-2'>
          <LanguageDropdown />
          <ModeToggle />
        </div>
      )}
      {children}
    </div>
  )
}

export default BlankLayout
