'use client'

import { useLocale } from '@/contexts/LocaleContext'

const Footer = () => {
  const { t } = useLocale()

  return (
    <footer className='mt-auto border-t border-slate-200/80 bg-white/70 dark:border-slate-800 dark:bg-slate-950/70'>
      <div className='mx-auto flex w-full max-w-[90rem] items-center justify-between gap-3 px-4 py-4 text-xs text-slate-500 max-sm:flex-col sm:px-6 lg:px-8 dark:text-slate-400'>
        <p>© {new Date().getFullYear()} Atlas Retail 360 · {t('Sport. Plus loin ensemble.')}</p>
        <p className='font-medium text-slate-400 dark:text-slate-500'>{t('Plateforme de pilotage et d’analyse')}</p>
      </div>
    </footer>
  )
}

export default Footer
