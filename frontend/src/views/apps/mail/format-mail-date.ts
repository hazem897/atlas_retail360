import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'
import { enUS, fr } from 'date-fns/locale'

import type { Locale } from '@/contexts/LocaleContext'

export function formatLocalizedMailDate(date: Date, locale: Locale, t: (message: string) => string) {
  const dateLocale = locale === 'fr' ? fr : enUS
  const diffMs = Date.now() - date.getTime()

  if (diffMs < 60_000) return t('Just now')
  if (isToday(date)) return formatDistanceToNow(date, { addSuffix: true, locale: dateLocale })
  if (isYesterday(date)) return t('Yesterday')

  return format(date, 'MMM d', { locale: dateLocale })
}
