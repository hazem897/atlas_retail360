'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { LogOut, User, ShieldCheck } from 'lucide-react'

import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'
import { useAdmin } from '@/contexts/AdminContext'
import { useLocale } from '@/contexts/LocaleContext'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export default function ProfileDropdown() {
  const router = useRouter()
  const { admin } = useAdmin()
  const { t } = useLocale()

  const handleLogout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' })
    window.sessionStorage.removeItem(TAB_SESSION_KEY)
    router.push('/login')
    router.refresh()
  }

  const name = admin?.name || 'Hazem KHALED'
  const email = admin?.email || 'hazemhazem9089@gmail.com'
  const role = admin?.role ? admin.role.replace('_', ' ') : 'SUPER ADMIN'
  const displayRole = t(role)
  const initials = (admin?.firstName?.[0] || name[0] || 'H') + (admin?.lastName?.[0] || name[1] || 'A')
  const avatarUrl = admin?.avatarUrl

  return (
    <div className='flex items-center gap-3'>
      {/* Affichage direct Avatar / Nom et Rôle */}
      <DropdownMenu>
        <DropdownMenuTrigger className='flex items-center gap-2.5 rounded-full p-1 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] dark:hover:bg-slate-800'>
          {avatarUrl ? (
            <div className='relative size-9 overflow-hidden rounded-full border-2 border-[#0D9488] shadow-sm'>
              <Image
                src={avatarUrl}
                alt={name}
                width={36}
                height={36}
                className='size-full object-cover'
                unoptimized
              />
            </div>
          ) : (
            <div className='flex size-9 items-center justify-center rounded-full bg-[#12304A] text-xs font-extrabold text-white shadow-sm ring-2 ring-[#0D9488]/30'>
              {initials.toUpperCase()}
            </div>
          )}
          <div className='hidden text-start pr-1 lg:block'>
            <div className='text-xs font-bold leading-tight text-[#12304A] dark:text-slate-100'>{name}</div>
            <div className='text-[10px] font-extrabold tracking-wider text-[#0D9488] uppercase'>{displayRole}</div>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent align='end' className='w-64 p-2 bg-[#12304A] text-white rounded-xl shadow-xl border border-slate-700'>
          <DropdownMenuGroup>
            <DropdownMenuLabel className='p-2 font-normal'>
              <div className='flex items-center gap-3'>
                {avatarUrl ? (
                  <div className='relative size-11 overflow-hidden rounded-full border-2 border-[#0D9488] shadow-sm'>
                    <Image
                      src={avatarUrl}
                      alt={name}
                      width={44}
                      height={44}
                      className='size-full object-cover'
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className='flex size-11 items-center justify-center rounded-full bg-[#0D9488] text-sm font-extrabold text-white'>
                    {initials.toUpperCase()}
                  </div>
                )}
                <div className='flex flex-col text-start'>
                  <span className='text-sm font-bold text-white'>{name}</span>
                  <span className='text-xs text-slate-300 truncate max-w-[150px]'>{email}</span>
                  <span className='mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-[#0D9488]'>
                    <ShieldCheck className='size-3' /> {displayRole} &bull; {t('2FA Actif')}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className='my-1 bg-slate-700' />

          <DropdownMenuGroup>
            <DropdownMenuItem className='flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-200 rounded-lg hover:bg-slate-700/60 cursor-pointer'>
              <User className='size-4 text-slate-400' />
              <Link href='/profile' className='w-full'>{t('Mon Profil & Sécurité')}</Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator className='my-1 bg-slate-700' />

          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={handleLogout}
              className='flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-400 rounded-lg hover:bg-rose-950/40 cursor-pointer'
            >
              <LogOut className='size-4 text-rose-400' />
              <span>{t('Se déconnecter')}</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
