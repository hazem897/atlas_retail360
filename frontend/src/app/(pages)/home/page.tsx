'use client'

import { useEffect, useState } from 'react'

import Link from 'next/link'
import Image from 'next/image'
import {
  TrendingUp,
  Package,
  Users,
  DollarSign,
  Store,
  Globe2,
  Layers,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
} from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'

export default function HomePage() {
  const { t, locale } = useLocale()
  const isArabic = locale === 'ar'
  const DirectionalArrow = isArabic ? ArrowLeft : ArrowRight
  const brandName = t('ATLAS RETAIL 360')
  const [typedBrandName, setTypedBrandName] = useState('')

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedBrandName(brandName)

      return
    }

    let characterCount = 0
    let isDeleting = false
    let timeoutId: number

    const animateText = () => {
      if (!isDeleting) {
        characterCount += 1
        setTypedBrandName(brandName.slice(0, characterCount))

        if (characterCount === brandName.length) {
          isDeleting = true
          timeoutId = window.setTimeout(animateText, 1600)
        } else {
          timeoutId = window.setTimeout(animateText, 55)
        }

        return
      }

      characterCount -= 1
      setTypedBrandName(brandName.slice(0, characterCount))

      if (characterCount === 0) {
        isDeleting = false
        timeoutId = window.setTimeout(animateText, 120)
      } else {
        timeoutId = window.setTimeout(animateText, 32)
      }
    }

    timeoutId = window.setTimeout(animateText, 250)

    return () => window.clearTimeout(timeoutId)
  }, [brandName])

  return (
    <div className='relative min-h-full space-y-10 pb-16'>
      {/* 1. HERO BANNER - Charte graphique Atlas Retail 360 (#12304A & #0D9488) */}
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F263B] via-[#12304A] to-[#0D9488] p-8 text-white shadow-xl md:p-12 ${
          isArabic ? 'lg:flex lg:items-center lg:gap-10' : ''
        }`}
      >
        {/* Motif géométrique subtil */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-15'
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Lueurs d'ambiance */}
        <div className='pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-[#2DD4BF]/20 blur-3xl' />
        <div className='pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-[#F59E0B]/15 blur-3xl' />

        {/* Pattern filigrane très doux */}
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-[0.03]'
          style={{
            backgroundImage: "url('/images/atlas-logo.png')",
            backgroundRepeat: 'repeat',
            backgroundSize: '160px 160px',
          }}
        />

        <div className={`relative z-10 max-w-3xl space-y-6 ${isArabic ? 'lg:max-w-none lg:flex-1' : ''}`}>
          <div className='inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider text-teal-100 uppercase shadow-sm backdrop-blur-md'>
            <Sparkles className='size-3.5 text-[#F59E0B]' />
            <span>{t('ATLAS RETAIL 360 · PLATEFORME DÉCISIONNELLE')}</span>
          </div>

          <h1
            aria-label={`${t('Bienvenue chez')} ${brandName}`}
            className='text-2xl leading-tight font-black tracking-tight text-white sm:text-3xl md:text-5xl'
          >
            {t('Bienvenue chez')}{' '}
            <span dir='ltr' className='inline-grid align-baseline'>
              <span aria-hidden='true' className='invisible col-start-1 row-start-1 whitespace-nowrap'>
                {brandName}
              </span>
              <span
                aria-hidden='true'
                className='home-hero-typewriter col-start-1 row-start-1 justify-self-start whitespace-nowrap text-[#2DD4BF]'
              >
                {typedBrandName}
              </span>
            </span>
          </h1>

          <p className='text-lg leading-relaxed font-bold text-teal-100 md:text-2xl'>
            {t('Transformez vos données en décisions stratégiques.')}
          </p>

          <p className='max-w-2xl text-sm leading-relaxed font-medium text-slate-200/90 md:text-base'>
            {t(
              'Une plateforme centralisée pour piloter les ventes, les stocks, les clients et la performance commerciale de notre entreprise.'
            )}
          </p>

          <div className='flex flex-wrap items-center gap-4 pt-2'>
            <Link
              href='/dashboard'
              className='inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#0D9488]/30 transition-all hover:scale-[1.02] hover:bg-[#14b8a6] active:scale-[0.98]'
            >
              <span>{t('Découvrir les dashboards')}</span>
              <DirectionalArrow className='size-4' />
            </Link>

            <Link
              href='/stores'
              className='inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white shadow-sm backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/20'
            >
              <span>{t("Découvrir l'entreprise")}</span>
              <Store className='size-4 text-[#2DD4BF]' />
            </Link>
          </div>
        </div>

        {/* Badge Logo officiel à droite */}
        <div
          className={`absolute right-8 bottom-8 hidden flex-col items-center gap-3 rounded-2xl border border-white/20 bg-white/95 p-5 text-[#12304A] shadow-2xl backdrop-blur-xl lg:flex ${
            isArabic ? 'lg:static lg:shrink-0' : ''
          }`}
        >
          <div className='relative size-24 overflow-hidden rounded-full border-2 border-[#0D9488]/30 bg-slate-50 p-1.5 shadow-inner'>
            <Image
              src='/images/atlas-logo.png'
              alt={t('Atlas Retail 360')}
              width={96}
              height={96}
              className='size-full object-contain'
              priority
            />
          </div>
          <div className='text-center'>
            <span className='block text-xs font-extrabold tracking-tight text-[#12304A]'>{t('Atlas Retail 360')}</span>
            <span className='block text-[10px] font-bold tracking-wider text-[#0D9488] uppercase'>
              {t('Sport. Plus loin ensemble.')}
            </span>
          </div>
        </div>
      </div>

      {/* 2. ATLAS RETAIL 360 EN CHIFFRES */}
      <div className='space-y-5'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h2 className='text-xl font-extrabold tracking-tight text-[#12304A] md:text-2xl'>
              {t('ATLAS RETAIL 360 en chiffres')}
            </h2>
            <p className='text-xs font-medium text-slate-500 md:text-sm'>
              {t('Présence internationale, puissance logistique et réseau omnisport unifié.')}
            </p>
          </div>
          <div className='hidden items-center gap-1.5 rounded-xl border border-[#0D9488]/20 bg-[#0D9488]/10 px-3.5 py-1.5 text-xs font-bold text-[#0D9488] shadow-xs sm:flex'>
            <ShieldCheck className='size-4' />
            <span>{t('Données certifiées Master BI')}</span>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4'>
          {/* 12 Magasins physiques */}
          <div className='group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488]/40 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-[#12304A]/10 text-[#12304A] transition-all group-hover:bg-[#12304A] group-hover:text-white'>
                <Store className='size-6' />
              </div>
              <span className='rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                {t('Réseau')}
              </span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl font-black text-[#12304A] tabular-nums md:text-4xl'>12</div>
              <div className='mt-1 text-sm font-bold text-slate-800'>{t('Magasins physiques')}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]'>
              <CheckCircle2 className='size-3.5 shrink-0' />
              <span>{t('Tunisie, France & Suisse')}</span>
            </div>
          </div>

          {/* 3 Pays d'activité */}
          <div className='group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488]/40 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488] transition-all group-hover:bg-[#0D9488] group-hover:text-white'>
                <Globe2 className='size-6' />
              </div>
              <span className='rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                {t('Territoires')}
              </span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl font-black text-[#12304A] tabular-nums md:text-4xl'>3</div>
              <div className='mt-1 text-sm font-bold text-slate-800'>{t("Pays d'activité")}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]'>
              <CheckCircle2 className='size-3.5 shrink-0' />
              <span>{t('Multi-devises (TND, EUR, CHF)')}</span>
            </div>
          </div>

          {/* 6 Familles de produits */}
          <div className='group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488]/40 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-all group-hover:bg-amber-500 group-hover:text-white'>
                <Layers className='size-6' />
              </div>
              <span className='rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                {t('Offre')}
              </span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl font-black text-[#12304A] tabular-nums md:text-4xl'>6</div>
              <div className='mt-1 text-sm font-bold text-slate-800'>{t('Familles de produits')}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]'>
              <CheckCircle2 className='size-3.5 shrink-0' />
              <span>{t('Running, Rando, Fitness, Cycle...')}</span>
            </div>
          </div>

          {/* 1 Canal e-commerce */}
          <div className='group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488]/40 hover:shadow-lg'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-all group-hover:bg-blue-600 group-hover:text-white'>
                <ShoppingBag className='size-6' />
              </div>
              <span className='rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-bold tracking-wider text-slate-600 uppercase'>
                {t('Digital')}
              </span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl font-black text-[#12304A] tabular-nums md:text-4xl'>1</div>
              <div className='mt-1 text-sm font-bold text-slate-800'>{t('Canal e-commerce')}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]'>
              <CheckCircle2 className='size-3.5 shrink-0' />
              <span>{t('Vente en ligne unifiée 360°')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. EXPLOREZ NOTRE PLATEFORME */}
      <div className='space-y-5'>
        <div>
          <h2 className='text-xl font-extrabold tracking-tight text-[#12304A] md:text-2xl'>
            {t('Explorez notre plateforme')}
          </h2>
          <p className='text-xs font-medium text-slate-500 md:text-sm'>
            {t('Les 4 piliers analytiques pour piloter la rentabilité et la croissance commerciale.')}
          </p>
        </div>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          {/* Module 1: Analyse des ventes */}
          <Link
            href='/dashboard'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488] hover:shadow-xl'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488] transition-transform group-hover:scale-110'>
                  <TrendingUp className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200/60'>
                  {t('Temps réel')}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#12304A] transition-colors group-hover:text-[#0D9488]'>
                  {t('Analyse des ventes')}
                </h3>
                <p className='mt-1.5 text-sm font-medium text-slate-600'>
                  {t("Suivre le chiffre d'affaires et les performances commerciales.")}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#0D9488] transition-transform group-hover:translate-x-1.5'>
              <span>{t('Consulter les ventes')}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>

          {/* Module 2: Gestion des stocks */}
          <Link
            href='/products'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488] hover:shadow-xl'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-[#12304A]/10 text-[#12304A] transition-transform group-hover:scale-110'>
                  <Package className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-200/60'>
                  {t('Inventaire & Réassort')}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#12304A] transition-colors group-hover:text-[#0D9488]'>
                  {t('Gestion des stocks')}
                </h3>
                <p className='mt-1.5 text-sm font-medium text-slate-600'>
                  {t('Suivre les niveaux de stock et les mouvements.')}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#0D9488] transition-transform group-hover:translate-x-1.5'>
              <span>{t('Voir le catalogue & stocks')}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>

          {/* Module 3: Analyse des clients */}
          <Link
            href='/products'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488] hover:shadow-xl'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-transform group-hover:scale-110'>
                  <Users className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-200/60'>
                  {t('Segmentation RFM')}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#12304A] transition-colors group-hover:text-[#0D9488]'>
                  {t('Analyse des clients')}
                </h3>
                <p className='mt-1.5 text-sm font-medium text-slate-600'>
                  {t('Comprendre les segments et le comportement des clients.')}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#0D9488] transition-transform group-hover:translate-x-1.5'>
              <span>{t('Explorer la clientèle')}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>

          {/* Module 4: Performance financière */}
          <Link
            href='/reports'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0D9488] hover:shadow-xl'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 transition-transform group-hover:scale-110'>
                  <DollarSign className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700 ring-1 ring-purple-200/60'>
                  {t('Rentabilité & Marge')}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#12304A] transition-colors group-hover:text-[#0D9488]'>
                  {t('Performance financière')}
                </h3>
                <p className='mt-1.5 text-sm font-medium text-slate-600'>
                  {t('Analyser les marges, les budgets et les retours.')}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#0D9488] transition-transform group-hover:translate-x-1.5'>
              <span>{t('Rapports & Décisionnel')}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>
        </div>
      </div>

      {/* 4. FOOTER CHARTE ATLAS RETAIL 360 */}
      <div className='rounded-2xl border border-slate-200 bg-white p-5 text-center text-xs font-semibold text-slate-600 shadow-xs'>
        <span className='font-extrabold text-[#12304A]'>{t('ATLAS RETAIL 360')}</span>{' '}
        <span className='text-[#0D9488]'>
          {t('· Business Intelligence & Decision Support · Sport. Plus loin ensemble.')}
        </span>
      </div>
    </div>
  )
}
