'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { messages } from '@/i18n/messages'

export type Locale = 'fr' | 'en' | 'ar'

type LocaleContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (message: string) => string
}

const STORAGE_KEY = 'atlas-locale'
const LocaleContext = createContext<LocaleContextValue | null>(null)

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('fr')

  useEffect(() => {
    const savedLocale = window.localStorage.getItem(STORAGE_KEY)

    if (savedLocale === 'en' || savedLocale === 'fr' || savedLocale === 'ar') setLocaleState(savedLocale)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  }, [locale])

  const setLocale = useCallback((nextLocale: Locale) => {
    window.localStorage.setItem(STORAGE_KEY, nextLocale)
    setLocaleState(nextLocale)
  }, [])

  const t = useCallback((message: string) => messages[locale][message] ?? message, [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const context = useContext(LocaleContext)

  if (!context) throw new Error('useLocale doit être utilisé dans LocaleProvider.')

  return context
}
