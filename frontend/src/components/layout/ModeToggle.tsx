'use client'

import { useEffect, useState } from 'react'

// Third-party Imports
import { useTheme } from 'next-themes'
import { MoonStarIcon, SunIcon } from 'lucide-react'

// Component Imports
import { Button } from '@/components/ui/button'
import { useLocale } from '@/contexts/LocaleContext'

const ModeToggle = () => {
  const { setTheme, resolvedTheme } = useTheme()
  const { t } = useLocale()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  const handleModeChange = () => {
    setTheme(isDark ? 'light' : 'dark')
  }

  return (
    <Button
      type='button'
      variant='outline'
      size='icon'
      aria-label={t(isDark ? 'Basculer vers le thème clair' : 'Basculer vers le thème sombre')}
      title={t(isDark ? 'Basculer vers le thème clair' : 'Basculer vers le thème sombre')}
      onClick={handleModeChange}
      className='size-10 rounded-xl border-slate-200 bg-white px-0! text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
    >
      {isDark ? <MoonStarIcon aria-hidden='true' className='size-4' /> : <SunIcon aria-hidden='true' className='size-4' />}
    </Button>
  )
}

export default ModeToggle
