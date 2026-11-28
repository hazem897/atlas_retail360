'use client'

import { Fragment } from 'react'

import { usePathname } from 'next/navigation'

import { ShieldCheck } from 'lucide-react'

import GlobalSearch from '@/components/layout/GlobalSearch'
import ModeToggle from '@/components/layout/ModeToggle'
import ProfileDropdown from '@/components/shared/ProfileDropdown'
import LanguageDropdown from '@/components/shared/LanguageDropdown'
import { useLocale } from '@/contexts/LocaleContext'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarTrigger } from '@/components/ui/sidebar'

const Header = () => {
  const pathname = usePathname()
  const { t, locale } = useLocale()
  const segments = pathname.split('/').filter(Boolean)

  return (
    <header className='sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90 dark:shadow-black/20'>
      <div className='mx-auto flex min-h-16 items-center gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8'>
        <div className='flex shrink-0 items-center gap-2 sm:gap-4'>
          <SidebarTrigger className='rounded-xl p-2 text-[#12304A] transition-colors hover:bg-emerald-50 dark:text-slate-100 dark:hover:bg-slate-800 [&_svg]:size-5!' />
          <Separator orientation='vertical' className='hidden h-4! bg-slate-200 dark:bg-slate-700 sm:block' />
          <Breadcrumb className='hidden sm:block'>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/dashboard' className='text-xs font-medium text-slate-500 transition-colors hover:text-[#0D9488] dark:text-slate-400'>
                  Atlas Retail 360
                </BreadcrumbLink>
              </BreadcrumbItem>
              {segments.length > 0 && (
                <BreadcrumbSeparator className={locale === 'ar' ? '[&>svg]:rotate-180' : undefined} />
              )}
              {segments.map((segment, index) => {
                const isLast = index === segments.length - 1
                const label = segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                const href = '/' + segments.slice(0, index + 1).join('/')

                return (
                  <Fragment key={href}>
                    <BreadcrumbItem>
                      {isLast ? (
                        <BreadcrumbPage className='text-xs font-semibold text-[#12304A] dark:text-slate-100'>{t(label)}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href={href} className='text-xs font-medium text-slate-500 transition-colors hover:text-[#0D9488] dark:text-slate-400'>
                          {t(label)}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && (
                      <BreadcrumbSeparator className={locale === 'ar' ? '[&>svg]:rotate-180' : undefined} />
                    )}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className='flex min-w-0 flex-1 items-center justify-center px-1 sm:px-3'>
          <GlobalSearch />
        </div>

        <div className='flex shrink-0 items-center gap-1.5 sm:gap-3'>
          <div className='hidden items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 xl:flex'>
            <ShieldCheck className='size-3.5 text-emerald-700' />
            <span>{t('Espace sécurisé')}</span>
          </div>
          <LanguageDropdown />
          <ModeToggle />
          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export default Header
