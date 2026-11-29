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
      {/* 1. HERO BANNER - Thème Clair & Vert pastel de l'entreprise (non noir) */}
      <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EBF5EE] via-[#E2F0E7] to-[#D5EADB] p-8 md:p-12 text-[#12304A] shadow-xl border border-[#2D5A3C]/15 ${isArabic ? 'lg:flex lg:items-center lg:gap-10' : ''}`}>
        {/* Lueur d'ambiance claire */}
        <div className='absolute -right-20 -top-20 size-96 rounded-full bg-[#3D704D]/10 blur-3xl pointer-events-none' />
        <div className='absolute -left-20 -bottom-20 size-80 rounded-full bg-[#E5A93C]/10 blur-3xl pointer-events-none' />

        {/* Pattern filigrane très doux */}
        <div 
          className='pointer-events-none absolute inset-0 opacity-[0.04]'
          style={{
            backgroundImage: "url('/images/atlas-logo.png')",
            backgroundRepeat: 'repeat',
            backgroundSize: '160px 160px'
          }}
        />

        <div className={`relative z-10 max-w-3xl space-y-6 ${isArabic ? 'lg:max-w-none lg:flex-1' : ''}`}>
          <div className='inline-flex items-center gap-2 rounded-full border border-[#2D5A3C]/30 bg-white/80 px-4 py-1.5 text-xs font-bold tracking-wider uppercase text-[#2D5A3C] shadow-sm backdrop-blur-sm'>
            <Sparkles className='size-3.5 text-[#E5A93C]' />
            <span>{t("ATLAS RETAIL 360 · PLATEFORME DÉCISIONNELLE")}</span>
          </div>

          <h1
            aria-label={`${t('Bienvenue chez')} ${brandName}`}
            className='text-2xl font-black tracking-tight leading-tight text-[#1E3F28] sm:text-3xl md:text-5xl'
          >
            {t('Bienvenue chez')}{' '}
            <span dir='ltr' className='inline-grid align-baseline'>
              <span aria-hidden='true' className='invisible col-start-1 row-start-1 whitespace-nowrap'>
                {brandName}
              </span>
              <span
                aria-hidden='true'
                className='home-hero-typewriter col-start-1 row-start-1 justify-self-start whitespace-nowrap text-[#2D5A3C]'
              >
                {typedBrandName}
              </span>
            </span>
          </h1>

          <p className='text-lg md:text-2xl font-bold text-[#2D5A3C] leading-relaxed'>
            {t("Transformez vos données en décisions stratégiques.")}
          </p>

          <p className='text-sm md:text-base text-slate-700 leading-relaxed max-w-2xl font-medium'>
            {t("Une plateforme centralisée pour piloter les ventes, les stocks, les clients et la performance commerciale de notre entreprise.")}
          </p>

          <div className='flex flex-wrap items-center gap-4 pt-2'>
            <Link
              href='/dashboard'
              className='inline-flex items-center gap-2 rounded-xl bg-[#2D5A3C] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#2D5A3C]/25 hover:bg-[#23472F] hover:scale-[1.02] active:scale-[0.98] transition-all'
            >
              <span>{t("Découvrir les dashboards")}</span>
              <DirectionalArrow className='size-4' />
            </Link>

            <Link
              href='/stores'
              className='inline-flex items-center gap-2 rounded-xl border-2 border-[#2D5A3C]/30 bg-white/90 px-6 py-3.5 text-sm font-bold text-[#2D5A3C] shadow-sm hover:bg-white hover:border-[#2D5A3C] transition-all'
            >
              <span>{t("Découvrir l'entreprise")}</span>
              <Store className='size-4 text-[#2D5A3C]' />
            </Link>
          </div>
        </div>

        {/* Badge Logo officiel à droite */}
        <div className={`absolute right-8 bottom-8 hidden lg:flex flex-col items-center gap-3 rounded-2xl border border-[#2D5A3C]/20 bg-white/90 p-5 backdrop-blur-xl shadow-xl ${isArabic ? 'lg:static lg:shrink-0' : ''}`}>
          <div className='relative size-24 overflow-hidden rounded-full border-2 border-[#2D5A3C]/30 bg-[#EBF5EE] p-1.5 shadow-inner'>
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
            <span className='block text-xs font-extrabold tracking-tight text-[#1E3F28]'>{t('Atlas Retail 360')}</span>
            <span className='block text-[10px] font-bold uppercase tracking-wider text-[#2D5A3C]'>{t("Sport. Plus loin ensemble.")}</span>
          </div>
        </div>
      </div>

      {/* 2. ATLAS RETAIL 360 EN CHIFFRES */}
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <div>
            <h2 className='text-xl md:text-2xl font-extrabold text-[#1E3F28]'>
              {t("ATLAS RETAIL 360 en chiffres")}
            </h2>
            <p className='text-xs md:text-sm text-slate-600 font-medium'>
              {t("Présence internationale, puissance logistique et réseau omnisport unifié.")}
            </p>
          </div>
          <div className='hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#2D5A3C] bg-[#EBF5EE] border border-[#2D5A3C]/20 px-3.5 py-1.5 rounded-xl shadow-sm'>
            <ShieldCheck className='size-4' />
            <span>{t("Données certifiées Master BI")}</span>
          </div>
        </div>

        <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6'>
          {/* 12 Magasins physiques */}
          <div className='relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-[#2D5A3C]/40 transition-all group'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#2D5A3C] group-hover:bg-[#2D5A3C] group-hover:text-white transition-all'>
                <Store className='size-6' />
              </div>
              <span className='text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded'>{t("Réseau")}</span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl md:text-4xl font-black text-[#1E3F28]'>12</div>
              <div className='text-sm font-bold text-slate-800 mt-1'>{t("Magasins physiques")}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800'>
              <CheckCircle2 className='size-3.5 text-emerald-700' />
              <span>{t("Tunisie, France & Suisse")}</span>
            </div>
          </div>

          {/* 3 Pays d'activité */}
          <div className='relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-[#2D5A3C]/40 transition-all group'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#2D5A3C] group-hover:bg-[#2D5A3C] group-hover:text-white transition-all'>
                <Globe2 className='size-6' />
              </div>
              <span className='text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded'>{t("Territoires")}</span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl md:text-4xl font-black text-[#1E3F28]'>3</div>
              <div className='text-sm font-bold text-slate-800 mt-1'>{t("Pays d'activité")}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800'>
              <CheckCircle2 className='size-3.5 text-emerald-700' />
              <span>{t("Multi-devises (TND, EUR, CHF)")}</span>
            </div>
          </div>

          {/* 6 Familles de produits */}
          <div className='relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-[#2D5A3C]/40 transition-all group'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-all'>
                <Layers className='size-6' />
              </div>
              <span className='text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded'>{t("Offre")}</span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl md:text-4xl font-black text-[#1E3F28]'>6</div>
              <div className='text-sm font-bold text-slate-800 mt-1'>{t("Familles de produits")}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800'>
              <CheckCircle2 className='size-3.5 text-emerald-700' />
              <span>{t("Running, Rando, Fitness, Cycle...")}</span>
            </div>
          </div>

          {/* 1 Canal e-commerce */}
          <div className='relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-[#2D5A3C]/40 transition-all group'>
            <div className='flex items-center justify-between'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700 group-hover:bg-blue-600 group-hover:text-white transition-all'>
                <ShoppingBag className='size-6' />
              </div>
              <span className='text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2 py-0.5 rounded'>{t("Digital")}</span>
            </div>
            <div className='mt-4'>
              <div className='text-3xl md:text-4xl font-black text-[#1E3F28]'>1</div>
              <div className='text-sm font-bold text-slate-800 mt-1'>{t("Canal e-commerce")}</div>
            </div>
            <div className='mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-800'>
              <CheckCircle2 className='size-3.5 text-emerald-700' />
              <span>{t("Vente en ligne unifiée 360°")}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. EXPLOREZ NOTRE PLATEFORME */}
      <div className='space-y-4'>
        <div>
          <h2 className='text-xl md:text-2xl font-extrabold text-[#1E3F28]'>
            {t("Explorez notre plateforme")}
          </h2>
          <p className='text-xs md:text-sm text-slate-600 font-medium'>
            {t("Les 4 piliers analytiques pour piloter la rentabilité et la croissance commerciale.")}
          </p>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          {/* Module 1: Analyse des ventes */}
          <Link
            href='/dashboard'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-[#2D5A3C] transition-all'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#2D5A3C] group-hover:scale-110 transition-transform'>
                  <TrendingUp className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800'>
                  {t("Temps réel")}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#1E3F28] group-hover:text-[#2D5A3C] transition-colors'>
                  {t("Analyse des ventes")}
                </h3>
                <p className='text-sm text-slate-600 font-medium mt-1.5'>
                  {t("Suivre le chiffre d'affaires et les performances commerciales.")}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#2D5A3C] group-hover:translate-x-1.5 transition-transform'>
              <span>{t("Consulter les ventes")}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>

          {/* Module 2: Gestion des stocks */}
          <Link
            href='/products'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-[#2D5A3C] transition-all'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#2D5A3C] group-hover:scale-110 transition-transform'>
                  <Package className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800'>
                  {t("Inventaire & Réassort")}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#1E3F28] group-hover:text-[#2D5A3C] transition-colors'>
                  {t("Gestion des stocks")}
                </h3>
                <p className='text-sm text-slate-600 font-medium mt-1.5'>
                  {t("Suivre les niveaux de stock et les mouvements.")}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#2D5A3C] group-hover:translate-x-1.5 transition-transform'>
              <span>{t("Voir le catalogue & stocks")}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>

          {/* Module 3: Analyse des clients */}
          <Link
            href='/products'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-[#2D5A3C] transition-all'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700 group-hover:scale-110 transition-transform'>
                  <Users className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800'>
                  {t("Segmentation RFM")}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#1E3F28] group-hover:text-[#2D5A3C] transition-colors'>
                  {t("Analyse des clients")}
                </h3>
                <p className='text-sm text-slate-600 font-medium mt-1.5'>
                  {t("Comprendre les segments et le comportement des clients.")}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#2D5A3C] group-hover:translate-x-1.5 transition-transform'>
              <span>{t("Explorer la clientèle")}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>

          {/* Module 4: Performance financière */}
          <Link
            href='/reports'
            className='group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-xl hover:border-[#2D5A3C] transition-all'
          >
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-[#EBF5EE] text-[#2D5A3C] group-hover:scale-110 transition-transform'>
                  <DollarSign className='size-6' />
                </div>
                <span className='inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-bold text-purple-800'>
                  {t("Rentabilité & Marge")}
                </span>
              </div>
              <div>
                <h3 className='text-lg font-bold text-[#1E3F28] group-hover:text-[#2D5A3C] transition-colors'>
                  {t("Performance financière")}
                </h3>
                <p className='text-sm text-slate-600 font-medium mt-1.5'>
                  {t("Analyser les marges, les budgets et les retours.")}
                </p>
              </div>
            </div>
            <div className='mt-6 flex items-center gap-2 text-xs font-extrabold text-[#2D5A3C] group-hover:translate-x-1.5 transition-transform'>
              <span>{t("Rapports & Décisionnel")}</span>
              <DirectionalArrow className='size-3.5' />
            </div>
          </Link>
        </div>
      </div>

      {/* 4. FOOTER CLAIR */}
      <div className='rounded-2xl border border-[#2D5A3C]/15 bg-[#EBF5EE]/80 p-5 text-center text-xs text-[#2D5A3C] font-semibold shadow-sm'>
        <span className='font-extrabold text-[#1E3F28]'>{t('ATLAS RETAIL 360')}</span> {t('· Business Intelligence & Decision Support · Sport. Plus loin ensemble.')}
      </div>
    </div>
  )
}
