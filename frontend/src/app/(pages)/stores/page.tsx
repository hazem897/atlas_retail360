'use client'

import { useEffect, useMemo, useState } from 'react'

import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Globe2,
  MapPin,
  Search,
  Sparkles,
  Store,
  UserCheck,
  X,
} from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'

const DIGITAL_STORE_URL = 'https://atlas-360-digital-store.vercel.app/'

function getCountryFlag(country: string): string {
  const normalized = country?.toLowerCase() || ''

  if (normalized.includes('france')) return '🇫🇷'
  if (normalized.includes('tunisie') || normalized.includes('tunisia')) return '🇹🇳'
  if (normalized.includes('suisse') || normalized.includes('switzerland')) return '🇨🇭'

  return '🌐'
}

export default function StoresPage() {
  const { t, locale } = useLocale()
  const formattingLocale = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const [stores, setStores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalStore, setModalStore] = useState<any | null>(null)
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    apiFetch('/stores')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.stores)) {
          const sorted = [...data.stores].sort((a, b) => {
            const aDigital = a.code === 'WEB-INT-01' || a.type === 'ECOMMERCE' ? 0 : 1
            const bDigital = b.code === 'WEB-INT-01' || b.type === 'ECOMMERCE' ? 0 : 1

            if (aDigital !== bDigital) return aDigital - bDigital

            return String(a.code || '').localeCompare(String(b.code || ''))
          })

          setStores(sorted)
        }

        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const digitalStores = useMemo(
    () => stores.filter((store) => store.code === 'WEB-INT-01' || store.type === 'ECOMMERCE'),
    [stores]
  )

  const physicalStores = useMemo(
    () => stores.filter((store) => store.code !== 'WEB-INT-01' && store.type !== 'ECOMMERCE'),
    [stores]
  )

  const countries = useMemo(() => {
    const unique = new Set<string>()

    physicalStores.forEach((store) => {
      if (store.country) unique.add(store.country)
    })

    return Array.from(unique)
  }, [physicalStores])

  const filteredStores = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return stores.filter((store) => {
      const isDigital = store.code === 'WEB-INT-01' || store.type === 'ECOMMERCE'

      if (selectedFilter === 'ECOMMERCE' && !isDigital) return false

      if (selectedFilter !== 'ALL' && selectedFilter !== 'ECOMMERCE' && store.country !== selectedFilter) {
        return false
      }

      if (!query) return true

      return [store.name, store.code, store.city, store.country, store.manager_name, store.currency]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query))
    })
  }, [stores, selectedFilter, searchQuery])

  const featuredDigital =
    selectedFilter === 'ALL' || selectedFilter === 'ECOMMERCE'
      ? filteredStores.find((store) => store.code === 'WEB-INT-01' || store.type === 'ECOMMERCE')
      : undefined

  const gridStores = filteredStores.filter((store) => store.id !== featuredDigital?.id)

  const totalSurface = useMemo(
    () => physicalStores.reduce((sum, store) => sum + (Number(store.surface_m2) || 0), 0),
    [physicalStores]
  )

  return (
    <div className='space-y-6 pb-12'>
      {/* Hero Header */}
      <header className='relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F263B] via-[#12304A] to-[#0D9488] p-6 text-white shadow-xl sm:p-8'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-15'
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className='relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between'>
          <div className='max-w-2xl'>
            <div className='inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-teal-100 backdrop-blur-sm'>
              <Store className='size-3.5 text-teal-300' />
              <span>{t('Réseau Omnicanal Atlas Retail 360')}</span>
            </div>
            <h1 className='mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl'>
              {t('Réseau Magasins & E-Commerce')}
            </h1>
            <p className='mt-2 text-sm leading-6 text-slate-200/95'>
              {t('12 points de vente physiques en Tunisie, France et Suisse + 1 plateforme eCommerce internationale.')}
            </p>
          </div>

          <div className='grid grid-cols-3 gap-3 sm:gap-4'>
            <div className='rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm'>
              <p className='text-[11px] font-semibold tracking-wide text-teal-200 uppercase'>{t('Sites actifs')}</p>
              <p className='mt-1 text-xl font-extrabold tabular-nums sm:text-2xl'>{stores.length || 13}</p>
            </div>
            <div className='rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm'>
              <p className='text-[11px] font-semibold tracking-wide text-teal-200 uppercase'>{t('En ligne')}</p>
              <p className='mt-1 text-xl font-extrabold tabular-nums sm:text-2xl'>{digitalStores.length || 1}</p>
            </div>
            <div className='rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm'>
              <p className='text-[11px] font-semibold tracking-wide text-teal-200 uppercase'>{t('Surface totale')}</p>
              <p className='mt-1 text-xl font-extrabold tabular-nums sm:text-2xl'>
                {totalSurface ? `${formatNumberShort(totalSurface, formattingLocale)} m²` : '—'}
              </p>
            </div>
          </div>
        </div>
        <div className='pointer-events-none absolute -right-12 -bottom-20 size-64 rounded-full bg-teal-300/20 blur-3xl' />
      </header>

      {/* Filters & Search Bar */}
      <div className='flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-wrap items-center gap-2'>
          <button
            type='button'
            onClick={() => setSelectedFilter('ALL')}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              selectedFilter === 'ALL'
                ? 'bg-[#12304A] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#12304A]'
            }`}
          >
            {t('Tous')} ({stores.length})
          </button>
          <button
            type='button'
            onClick={() => setSelectedFilter('ECOMMERCE')}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              selectedFilter === 'ECOMMERCE'
                ? 'bg-[#0D9488] text-white shadow-sm'
                : 'bg-emerald-50 text-[#0D9488] hover:bg-emerald-100/80'
            }`}
          >
            <Globe2 className='size-3.5' />
            <span>{t('Boutique en ligne')} ({digitalStores.length})</span>
          </button>
          {countries.map((country) => (
            <button
              key={country}
              type='button'
              onClick={() => setSelectedFilter(country)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                selectedFilter === country
                  ? 'bg-[#12304A] text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#12304A]'
              }`}
            >
              <span>{getCountryFlag(country)}</span>
              <span>{country}</span>
            </button>
          ))}
        </div>

        <div className='relative w-full sm:w-64'>
          <Search className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400' />
          <input
            type='text'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Rechercher un magasin, ville...')}
            className='w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/15'
          />
        </div>
      </div>

      {loading ? (
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className='h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'>
              <div className='flex justify-between'>
                <div className='h-5 w-20 rounded bg-slate-200' />
                <div className='h-5 w-24 rounded-full bg-slate-100' />
              </div>
              <div className='mt-4 h-5 w-2/3 rounded bg-slate-200' />
              <div className='mt-4 space-y-2'>
                <div className='h-3.5 w-1/2 rounded bg-slate-100' />
                <div className='h-3.5 w-3/4 rounded bg-slate-100' />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className='space-y-6'>
          {/* 1. Boutique en ligne mise en avant en premier */}
          {featuredDigital && (
            <section
              onClick={() => setModalStore(featuredDigital)}
              className='group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-[#0D9488]/30 bg-gradient-to-br from-[#0F263B] via-[#12304A] to-[#0B3A3D] p-6 text-white shadow-lg transition-all duration-200 hover:border-[#2DD4BF] hover:shadow-xl'
            >
              <div className='relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between'>
                <div className='space-y-3'>
                  <div className='flex flex-wrap items-center gap-2.5'>
                    <span className='rounded-lg bg-white/15 px-2.5 py-1 font-mono text-xs font-bold text-teal-200 backdrop-blur-sm'>
                      {featuredDigital.code}
                    </span>
                    <span className='inline-flex items-center gap-1.5 rounded-full bg-purple-500/25 px-3 py-1 text-xs font-bold text-purple-100 ring-1 ring-purple-300/30'>
                      <Sparkles className='size-3.5 text-purple-200' />
                      {t('Boutique en ligne officielle')}
                    </span>
                    <span className='inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/30'>
                      <span className='size-2 animate-pulse rounded-full bg-emerald-400' />
                      {t('En ligne · 24/7')}
                    </span>
                  </div>

                  <div>
                    <h2 className='text-xl font-extrabold tracking-tight text-white transition-colors group-hover:text-[#2DD4BF] sm:text-2xl'>
                      {featuredDigital.name}
                    </h2>
                    <p className='mt-1 font-mono text-xs text-teal-200/90'>{DIGITAL_STORE_URL}</p>
                  </div>

                  <div className='flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-200'>
                    <div className='flex items-center gap-1.5'>
                      <MapPin className='size-3.5 text-teal-300' />
                      <span>
                        {featuredDigital.city}, <strong className='text-white'>{featuredDigital.country}</strong>
                      </span>
                    </div>
                    <div className='flex items-center gap-1.5'>
                      <Globe className='size-3.5 text-teal-300' />
                      <span>
                        {t('Devise locale :')} <strong className='text-white'>{featuredDigital.currency}</strong> ({t('Taux:')}{' '}
                        {Number(featuredDigital.exchange_rate_to_eur).toLocaleString(formattingLocale)} €)
                      </span>
                    </div>
                    <div className='flex items-center gap-1.5'>
                      <UserCheck className='size-3.5 text-teal-300' />
                      <span>
                        {t('Responsable :')} <strong className='text-white'>{featuredDigital.manager_name}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className='flex flex-wrap items-center gap-3 lg:shrink-0'>
                  <button
                    type='button'
                    onClick={(e) => {
                      e.stopPropagation()
                      setModalStore(featuredDigital)
                    }}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-bold text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/25'
                  >
                    <Globe2 className='size-4 text-[#2DD4BF]' />
                    <span>{t('Aperçu du site')}</span>
                  </button>
                  <a
                    href={DIGITAL_STORE_URL}
                    target='_blank'
                    rel='noopener noreferrer'
                    onClick={(e) => e.stopPropagation()}
                    className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0D9488]/30 transition hover:bg-[#14b8a6]'
                  >
                    <ExternalLink className='size-4' />
                    <span>{t('Ouvrir le site officiel')}</span>
                  </a>
                </div>
              </div>
              <div className='pointer-events-none absolute -right-10 -bottom-16 size-52 rounded-full bg-[#2DD4BF]/15 blur-3xl' />
            </section>
          )}

          {/* 2. Grille des magasins physiques */}
          {gridStores.length > 0 ? (
            <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'>
              {gridStores.map((store) => (
                <div
                  key={store.id}
                  className='group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488]/40 hover:shadow-md'
                >
                  <div>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-[#12304A]'>
                        {store.code}
                      </span>
                      <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/60'>
                        <CheckCircle2 className='size-3' />
                        {store.type === 'PHYSICAL' ? t('PHYSICAL') : store.type}
                      </span>
                    </div>

                    <div className='mt-3.5 flex items-start justify-between gap-2'>
                      <h3 className='text-base font-bold text-[#12304A] transition-colors group-hover:text-[#0D9488]'>
                        {store.name}
                      </h3>
                      <span className='text-base leading-none' title={store.country}>
                        {getCountryFlag(store.country)}
                      </span>
                    </div>

                    <div className='mt-3.5 space-y-2 text-xs text-[#334155]'>
                      <div className='flex items-center gap-2'>
                        <MapPin className='size-3.5 shrink-0 text-[#0D9488]' />
                        <span>
                          {store.city}, <strong className='text-[#12304A]'>{store.country}</strong>
                        </span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Globe className='size-3.5 shrink-0 text-slate-400' />
                        <span>
                          {t('Devise locale :')} <strong className='text-[#12304A]'>{store.currency}</strong> ({t('Taux:')}{' '}
                          {Number(store.exchange_rate_to_eur).toLocaleString(formattingLocale)} €)
                        </span>
                      </div>
                      {store.surface_m2 > 0 && (
                        <div className='flex items-center gap-2'>
                          <Building2 className='size-3.5 shrink-0 text-slate-400' />
                          <span>
                            {t('Surface de vente :')}{' '}
                            <strong className='text-[#12304A]'>
                              {Number(store.surface_m2).toLocaleString(formattingLocale)} m²
                            </strong>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className='mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs'>
                    <span className='text-slate-400'>{t('Responsable :')}</span>
                    <span className='inline-flex items-center gap-1.5 font-semibold text-[#12304A]'>
                      <span className='flex size-5 items-center justify-center rounded-full bg-[#12304A]/10 text-[10px] font-bold text-[#12304A]'>
                        {String(store.manager_name || 'A').charAt(0).toUpperCase()}
                      </span>
                      {store.manager_name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !featuredDigital && (
              <div className='rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500'>
                {t('Aucun magasin ne correspond à votre recherche.')}
              </div>
            )
          )}
        </div>
      )}

      {/* Modal d'aperçu de la boutique en ligne */}
      {modalStore && (
        <div
          role='dialog'
          aria-modal='true'
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm animate-in fade-in duration-200 sm:p-6'
          onClick={() => setModalStore(null)}
        >
          <div
            className='relative flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl'
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className='flex items-center justify-between border-b border-slate-700 bg-[#12304A] px-5 py-3.5 text-white'>
              <div className='flex items-center gap-3'>
                <div className='flex size-9 items-center justify-center rounded-lg border border-[#0D9488]/40 bg-[#0D9488]/20'>
                  <Globe2 className='size-5 text-[#2DD4BF]' />
                </div>
                <div>
                  <div className='flex items-center gap-2'>
                    <h2 className='text-sm font-bold text-white sm:text-base'>{modalStore.name}</h2>
                    <span className='rounded bg-[#0D9488] px-2 py-0.5 text-[10px] font-bold text-white'>
                      {modalStore.code}
                    </span>
                  </div>
                  <p className='hidden font-mono text-xs text-slate-300 sm:block'>{DIGITAL_STORE_URL}</p>
                </div>
              </div>

              <div className='flex items-center gap-2'>
                <a
                  href={DIGITAL_STORE_URL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0f766e]'
                >
                  <ExternalLink className='size-3.5' />
                  <span>{t('Ouvrir le site officiel')}</span>
                </a>
                <button
                  type='button'
                  onClick={() => setModalStore(null)}
                  className='cursor-pointer rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white'
                  aria-label='Fermer'
                >
                  <X className='size-5' />
                </button>
              </div>
            </div>

            {/* Modal Iframe Content */}
            <div className='relative flex-1 w-full bg-slate-100'>
              <iframe
                src={DIGITAL_STORE_URL}
                title='Atlas 360 Digital Store'
                className='size-full border-0'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                sandbox='allow-scripts allow-same-origin allow-forms allow-popups'
              />
            </div>

            {/* Modal Footer */}
            <div className='flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-2.5 text-xs text-slate-500'>
              <span>{t('Plateforme eCommerce officielle')} &bull; Atlas Retail 360</span>
              <a
                href={DIGITAL_STORE_URL}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center gap-1 font-bold text-[#0D9488] hover:underline'
              >
                <span>{DIGITAL_STORE_URL}</span>
                <ExternalLink className='size-3' />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function formatNumberShort(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value)
}
