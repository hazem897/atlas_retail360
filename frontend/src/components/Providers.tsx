// React Imports
import type { ReactNode } from 'react'

import { LocaleProvider } from '@/contexts/LocaleContext'

// Component Imports
import { ThemeProvider } from './ThemeProvider'
import { SidebarProvider } from './ui/sidebar'
import { TooltipProvider } from './ui/tooltip'

type Props = {
  children: ReactNode
  sidebarDefaultOpen?: boolean
}

const Providers = ({ children, sidebarDefaultOpen }: Props) => {
  return (
    <LocaleProvider>
      <ThemeProvider attribute='class' defaultTheme='light' storageKey='atlas-theme' enableSystem={false}>
        <TooltipProvider>
          <SidebarProvider defaultOpen={sidebarDefaultOpen}>{children}</SidebarProvider>
        </TooltipProvider>
      </ThemeProvider>
    </LocaleProvider>
  )
}

export default Providers
