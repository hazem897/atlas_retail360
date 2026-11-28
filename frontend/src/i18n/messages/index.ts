import type { Locale } from '@/contexts/LocaleContext'

import { businessMessages } from './business'
import { legacyMessages } from './legacy'
import { shellMessages } from './shell'
import { arabicMessages } from './arabic'

export const messages: Record<Locale, Record<string, string>> = {
  fr: {
    ...shellMessages.fr,
    ...businessMessages.fr,
    ...legacyMessages.fr,
  },
  en: {
    ...shellMessages.en,
    ...businessMessages.en,
    ...legacyMessages.en,
  },
  ar: {
    ...shellMessages.en,
    ...businessMessages.en,
    ...legacyMessages.en,
    ...arabicMessages,
  },
}
