'use client'

import { useEffect, useMemo, useState } from 'react'

import { useRouter } from 'next/navigation'

import { Search } from 'lucide-react'

import { useAdmin } from '@/contexts/AdminContext'
import { useLocale } from '@/contexts/LocaleContext'
import type { MenuGroupSubItem, MenuItem, MenuLeafSubItem, MenuSubItem } from '@/configs/navConfig'
import { navItems } from '@/configs/navConfig'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'

type SearchResult = {
  href: string
  label: string
}

const isMenuGroup = (item: MenuSubItem): item is MenuGroupSubItem => 'childItems' in item

const collectResults = (items: MenuItem[]): SearchResult[] =>
  items.flatMap((item) => {
    if ('href' in item && item.href) return [{ href: item.href, label: item.label }]

    return (
      item.childItems?.flatMap((child) =>
        isMenuGroup(child)
          ? child.childItems.map((leaf: MenuLeafSubItem) => ({ href: leaf.href, label: leaf.label }))
          : [{ href: child.href, label: child.label }]
      ) ?? []
    )
  })

export default function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { admin } = useAdmin()
  const { t } = useLocale()

  const results = useMemo(() => {
    const visibleItems = navItems.flatMap((group) =>
      group.items.filter((item) => {
        if ('href' in item && (item.href === '/admin' || item.href === '/data-quality')) {
          return admin?.role === 'SUPER_ADMIN'
        }

        return true
      })
    )

    return collectResults(visibleItems)
  }, [admin?.role])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const navigate = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <>
      <Button
        type='button'
        variant='outline'
        aria-label={t('Rechercher une page')}
        onClick={() => setOpen(true)}
        className='h-10 w-10 justify-center rounded-xl border-slate-200 bg-white px-0! text-slate-500 hover:bg-slate-50 sm:w-full sm:max-w-xs sm:justify-start sm:gap-2.5 sm:px-3!'
      >
        <Search aria-hidden='true' className='size-4 shrink-0' />
        <span className='hidden min-w-0 flex-1 truncate text-start text-xs font-normal sm:block'>
          {t('Rechercher une page...')}
        </span>
        <kbd className='hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:block'>
          Ctrl K
        </kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={t('Rechercher une page')}
        description={t('Accédez rapidement aux pages de la plateforme.')}
        className='sm:max-w-xl'
      >
        <Command>
          <CommandInput placeholder={t('Rechercher une page...')} />
          <CommandList>
            <CommandEmpty>{t('Aucune page trouvée.')}</CommandEmpty>
            <CommandGroup heading={t('Pages')}>
              {results.map((result) => (
                <CommandItem
                  key={`${result.href}-${result.label}`}
                  value={`${t(result.label)} ${result.href}`}
                  onSelect={() => navigate(result.href)}
                >
                  <Search aria-hidden='true' className='size-4 text-muted-foreground' />
                  <span>{t(result.label)}</span>
                  <span className='ml-auto text-xs text-muted-foreground'>{result.href}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
