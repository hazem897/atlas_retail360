'use client'

import { Fragment } from 'react'
import { usePathname } from 'next/navigation'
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
import { Activity } from 'lucide-react'

const Header = () => {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  return (
    <header className='sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md'>
      <div className='mx-auto flex items-center justify-between gap-6 px-4 py-2.5 sm:px-6'>
        <div className='flex items-center gap-4'>
          <SidebarTrigger className='[&_svg]:size-5! text-[#12304A] hover:bg-slate-100 rounded-lg p-1.5' />
          <Separator orientation='vertical' className='hidden h-4! sm:block bg-slate-200' />
          <Breadcrumb className='hidden sm:block'>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/dashboard' className='text-xs font-semibold text-slate-500 hover:text-[#0D9488]'>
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
                        <BreadcrumbPage className='text-xs font-bold text-[#12304A]'>{label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink href={href} className='text-xs font-semibold text-slate-500 hover:text-[#0D9488]'>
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
          <div className='hidden items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800 md:flex'>
            <span className='size-2 rounded-full bg-emerald-500 animate-pulse' />
            <span>PostgreSQL Connecté &bull; Altas_Retail</span>
          </div>

          <ProfileDropdown />
        </div>
      </div>
    </header>
  )
}

export default Header
