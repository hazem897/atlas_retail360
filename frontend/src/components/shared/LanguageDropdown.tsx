'use client'

import { Globe2 } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { useLocale } from '@/contexts/LocaleContext'
import type { Locale } from '@/contexts/LocaleContext'

const LocaleFlag = ({ locale }: { locale: Locale }) => {
  const flagClass = 'h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] shadow-sm'

  if (locale === 'fr') {
    return (
      <svg aria-hidden='true' className={flagClass} viewBox='0 0 30 20'>
        <rect width='10' height='20' fill='#002395' />
        <rect x='10' width='10' height='20' fill='#fff' />
        <rect x='20' width='10' height='20' fill='#ed2939' />
      </svg>
    )
  }

  if (locale === 'en') {
    return (
      <svg aria-hidden='true' className={flagClass} viewBox='0 0 30 20'>
        <rect width='30' height='20' fill='#012169' />
        <path d='M0 0 30 20M30 0 0 20' stroke='#fff' strokeWidth='5' />
        <path d='M0 0 30 20M30 0 0 20' stroke='#c8102e' strokeWidth='2' />
        <path d='M15 0v20M0 10h30' stroke='#fff' strokeWidth='7' />
        <path d='M15 0v20M0 10h30' stroke='#c8102e' strokeWidth='3.5' />
      </svg>
    )
  }

  return (
    <svg aria-hidden='true' className={flagClass} viewBox='0 0 30 20'>
      <rect width='30' height='20' fill='#e70013' />
      <circle cx='15' cy='10' r='6.5' fill='#fff' />
      <circle cx='13.8' cy='10' r='3.8' fill='#e70013' />
      <circle cx='15.4' cy='10' r='3.3' fill='#fff' />
      <path d='m17 6.8.9 2 2.2.2-1.7 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.7-1.4 2.2-.2z' fill='#e70013' />
    </svg>
  )
}

const LanguageDropdown = () => {
  const { locale, setLocale, t } = useLocale()

  const localeOptions: Record<Locale, { label: string; shortCode: string }> = {
    ar: { label: 'العربية', shortCode: 'TUN' },
    fr: { label: 'Français', shortCode: 'FR' },
    en: { label: 'English', shortCode: 'EN' }
  }

  const localeOrder: Locale[] = ['ar', 'fr', 'en']
  const selectedLocale = localeOptions[locale]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type='button'
            variant='outline'
            aria-label={t('Choisir la langue')}
            className='h-10 gap-2 rounded-xl border-slate-600 bg-[#0b1628] px-3 text-xs font-bold text-white hover:bg-[#16243a] dark:border-slate-600 dark:bg-[#0b1628] dark:text-white dark:hover:bg-[#16243a]'
          >
            <LocaleFlag locale={locale} />
            <span>{selectedLocale.shortCode}</span>
            <Globe2 aria-hidden='true' className='size-4 text-[#0D9488]' />
          </Button>
        }
      />
      <DropdownMenuContent className='w-40' align='end'>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(value) => {
            if (value === 'fr' || value === 'en' || value === 'ar') setLocale(value)
          }}
        >
          {localeOrder.map((code) => {
            const option = localeOptions[code]

            return (
              <DropdownMenuRadioItem key={code} value={code}>
                <LocaleFlag locale={code} />
                <span>{option.shortCode}</span>
                <span>{option.label}</span>
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default LanguageDropdown
