'use client'

import { Fragment } from 'react'

import { usePathname } from 'next/navigation'

import { ShieldCheck } from 'lucide-react'

import ProfileDropdown from '@/components/shared/ProfileDropdown'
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
  const segments = pathname.split('/').filter(Boolean)

  return (
    <header className='sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl'>
      <div className='mx-auto flex min-h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8'>
        <div className='flex items-center gap-4'>
          <SidebarTrigger className='rounded-xl p-2 text-[#12304A] transition-colors hover:bg-emerald-50 [&_svg]:size-5!' />
          <Separator orientation='vertical' className='hidden h-4! sm:block bg-slate-200' />
          <Breadcrumb className='hidden sm:block'>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/dashboard' className='text-xs font-medium text-slate-500 transition-colors hover:text-[#0D9488]'>
                  Atlas Retail 360
                </BreadcrumbLink>
              </BreadcrumbItem>
              {segments.length > 0 && <BreadcrumbSeparator />}
              {segments.map((segment, index) => {
                const isLast = index === segments.length - 1
                const label = segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
                const href = '/' + segments.slice(0, index + 1).join('/')

                return (
                  <Fragment key={href}>
                    <BreadcrumbItem>
                      {isLast ? (
                        <BreadcrumbPage className='text-xs font-semibold text-[#12304A]'>{label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href={href} className='text-xs font-medium text-slate-500 transition-colors hover:text-[#0D9488]'>
                          {label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator />}
                  </Fragment>
                )
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className='flex items-center gap-4'>
          <div className='hidden items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 md:flex'>
            <ShieldCheck className='size-3.5 text-emerald-700' />
            <span>Espace sécurisé</span>
          </div>

          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export default Header
