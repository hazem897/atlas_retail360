'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'

import {
  catalogBrands,
  catalogProducts,
  productAudiences,
  productCategories,
  sportsFamilies,
  type CatalogProduct,
  type ProductAudience,
  type ProductCategory,
} from '@/data/notre-produit'

type AudienceFilter = ProductAudience | 'Tous'
type CategoryFilter = ProductCategory | 'all' | 'materials-accessories'
type PriceOrder = 'featured' | 'ascending' | 'descending'

const audienceOptions: AudienceFilter[] = ['Tous', ...productAudiences]

function ProductPhoto({
  src,
  alt,
  fallbackSrc,
  className = '',
}: {
  src: string
  alt: string
  fallbackSrc?: string
  className?: string
}) {
  const fallback = fallbackSrc ?? '/images/product-photo-placeholder.svg'
  const [displaySrc, setDisplaySrc] = useState(src)

  useEffect(() => {
    setDisplaySrc(src)
  }, [src])

  return (
    <div className={`overflow-hidden bg-slate-100 ${className}`}>
      <Image
        fill
        unoptimized
        sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
        src={displaySrc}
        alt={alt}
        className='object-cover'
        onError={() =>
          setDisplaySrc((current) =>
            current === fallback ? '/images/product-photo-placeholder.svg' : fallback
          )
        }
      />
    </div>
  )
}

function formatPrice(product: CatalogProduct) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: product.currency,
    maximumFractionDigits: 2,
  }).format(product.price)
}

export default function NotreProduitPage() {
  const [audience, setAudience] = useState<AudienceFilter>('Tous')
  const [familyId, setFamilyId] = useState('all')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [brand, setBrand] = useState('all')
  const [query, setQuery] = useState('')
  const [priceOrder, setPriceOrder] = useState<PriceOrder>('featured')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<CatalogProduct | null>(null)
  const [favoriteIds, setFavoriteIds] = useState<string[]>([])
  const brandFilterRef = useRef<HTMLSelectElement>(null)
  const catalogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!selectedProduct) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProduct(null)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedProduct])

  const familyProductCounts = useMemo(() => {
    const counts: Record<string, number> = {}

    catalogProducts.forEach((product) => {
      counts[product.family_id] = (counts[product.family_id] || 0) + 1
    })

    return counts
  }, [])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('fr')

    const filtered = catalogProducts.filter((product) => {
      const matchesAudience = audience === 'Tous' || product.target_audience === audience
      const matchesFamily = familyId === 'all' || product.family_id === familyId

      const matchesCategory =
        category === 'all' ||
        (category === 'materials-accessories'
          ? product.category === 'Équipements' || product.category === 'Accessoires'
          : product.category === category)

      const matchesBrand = brand === 'all' || product.brand === brand
      const matchesSearch = !normalizedQuery || product.product_name.toLocaleLowerCase('fr').includes(normalizedQuery)
      const matchesFavorite = !onlyFavorites || favoriteIds.includes(product.product_id)

      return matchesAudience && matchesFamily && matchesCategory && matchesBrand && matchesSearch && matchesFavorite
    })

    if (priceOrder === 'ascending') return filtered.sort((left, right) => left.price - right.price)
    if (priceOrder === 'descending') return filtered.sort((left, right) => right.price - left.price)

    return filtered
  }, [audience, brand, category, familyId, favoriteIds, onlyFavorites, priceOrder, query])

  const hasActiveFilters =
    audience !== 'Tous' ||
    familyId !== 'all' ||
    category !== 'all' ||
    brand !== 'all' ||
    query !== '' ||
    priceOrder !== 'featured' ||
    onlyFavorites

  function resetFilters() {
    setAudience('Tous')
    setFamilyId('all')
    setCategory('all')
    setBrand('all')
    setQuery('')
    setPriceOrder('featured')
    setOnlyFavorites(false)
  }

  function scrollToCatalog() {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function chooseAudience(nextAudience: AudienceFilter) {
    setAudience(nextAudience)
    scrollToCatalog()
  }

  function toggleFavorite(productId: string) {
    setFavoriteIds((current) =>
      current.includes(productId) ? current.filter((id) => id !== productId) : [...current, productId]
    )
  }

  return (
    <div className='min-h-screen space-y-8 pb-14 text-[#12304A]'>
      {/* Sub-navigation Bar */}
      <nav
        aria-label='Navigation de la boutique'
        className='sticky top-16 z-30 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 shadow-sm backdrop-blur-md'
      >
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-5 overflow-x-auto text-[11px] font-extrabold tracking-[0.11em] sm:gap-7'>
            <Link className='shrink-0 text-slate-500 transition hover:text-[#0D9488]' href='/home'>
              ACCUEIL
            </Link>
            <a
              className='shrink-0 border-b-2 border-[#0D9488] py-1 text-[#0D9488]'
              href='#catalog-hero'
              aria-current='page'
            >
              NOTRE PRODUIT
            </a>
            {productAudiences.map((option) => (
              <button
                key={option}
                type='button'
                onClick={() => chooseAudience(option)}
                className={`shrink-0 cursor-pointer py-1 transition hover:text-[#0D9488] ${
                  audience === option ? 'border-b-2 border-[#0D9488] text-[#0D9488]' : 'text-slate-500'
                }`}
              >
                {option.toLocaleUpperCase('fr')}
              </button>
            ))}
            <button
              type='button'
              onClick={() => {
                setBrand('all')
                brandFilterRef.current?.focus()
                scrollToCatalog()
              }}
              className='shrink-0 cursor-pointer py-1 text-slate-500 transition hover:text-[#0D9488]'
            >
              MARQUES
            </button>
            <button
              type='button'
              onClick={() => {
                setCategory('materials-accessories')
                scrollToCatalog()
              }}
              className={`shrink-0 cursor-pointer whitespace-nowrap py-1 transition hover:text-[#0D9488] ${
                category === 'materials-accessories'
                  ? 'border-b-2 border-[#0D9488] text-[#0D9488]'
                  : 'text-slate-500'
              }`}
            >
              MATÉRIELS & ACCESSOIRES
            </button>
          </div>

          <button
            type='button'
            onClick={() => {
              setOnlyFavorites((prev) => !prev)
              scrollToCatalog()
            }}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
              onlyFavorites
                ? 'bg-[#0D9488] text-white shadow-sm'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0D9488]/40 hover:text-[#0D9488]'
            }`}
          >
            <Heart className={`size-3.5 ${onlyFavorites || favoriteIds.length > 0 ? 'fill-current' : ''}`} />
            <span className='hidden sm:inline'>Favoris</span>
            <span className='rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] leading-none'>
              {favoriteIds.length}
            </span>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id='catalog-hero'
        className='relative isolate flex min-h-[340px] scroll-mt-36 items-end overflow-hidden rounded-3xl bg-[#0F263B] shadow-xl sm:min-h-[410px] lg:min-h-[450px]'
      >
        <ProductPhoto
          src={sportsFamilies[0].image}
          alt='Terrain de sport et collection Atlas Retail 360'
          className='absolute inset-0 -z-20 scale-100 bg-cover bg-center'
        />
        <div className='absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1E30]/95 via-[#12304A]/70 to-[#0D9488]/20' />
        <div className='max-w-3xl p-6 text-white sm:p-10 lg:p-14'>
          <span className='inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold tracking-[0.18em] text-teal-100 uppercase backdrop-blur-md'>
            <span className='size-2 animate-pulse rounded-full bg-[#2DD4BF]' />
            Atlas Retail 360 · Sport & mouvement
          </span>
          <h1 className='mt-5 max-w-2xl text-3xl leading-[1.08] font-black tracking-tight sm:text-5xl lg:text-6xl'>
            Découvrez notre collection sportive
          </h1>
          <p className='mt-4 max-w-xl text-sm leading-6 text-slate-200/95 sm:text-base'>
            Des équipements sélectionnés pour bouger, progresser et partager votre passion, quel que soit votre terrain de jeu.
          </p>
          <div className='mt-7 flex flex-wrap items-center gap-3'>
            <button
              type='button'
              onClick={scrollToCatalog}
              className='inline-flex cursor-pointer items-center gap-3 rounded-full bg-gradient-to-r from-[#0D9488] to-[#14b8a6] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#0D9488]/30 transition hover:brightness-110 active:scale-[0.98]'
            >
              <span>Explorer la collection</span>
              <ArrowRight className='size-4' />
            </button>
            <button
              type='button'
              onClick={() => {
                resetFilters()
                scrollToCatalog()
              }}
              className='inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20'
            >
              <Sparkles className='size-4 text-[#2DD4BF]' />
              <span>{catalogProducts.length} références</span>
            </button>
          </div>
        </div>
        <div className='absolute top-7 right-7 hidden rounded-full border border-white/25 bg-black/30 px-4 py-2 text-xs font-bold text-white backdrop-blur-md sm:flex sm:items-center sm:gap-2'>
          <span className='size-2 rounded-full bg-[#2DD4BF]' />
          <span>
            {sportsFamilies.length} univers · {catalogProducts.length} essentiels
          </span>
        </div>
      </section>

      {/* Sports Families Grid */}
      <section aria-labelledby='families-heading'>
        <div className='mb-5 flex items-end justify-between gap-4'>
          <div>
            <p className='text-xs font-bold tracking-[0.18em] text-[#0D9488] uppercase'>À chacun son terrain</p>
            <h2 id='families-heading' className='mt-1.5 text-2xl font-extrabold tracking-tight text-[#12304A] sm:text-3xl'>
              Explorez nos univers sportifs
            </h2>
          </div>
          <button
            type='button'
            onClick={() => {
              setFamilyId('all')
              scrollToCatalog()
            }}
            className='hidden cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#12304A] shadow-xs transition hover:border-[#0D9488] hover:text-[#0D9488] sm:inline-flex'
          >
            Tout voir <ArrowRight className='size-3.5' />
          </button>
        </div>

        <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6'>
          {sportsFamilies.map((family) => {
            const isSelected = familyId === family.family_id
            const count = familyProductCounts[family.family_id] || 0

            return (
              <button
                key={family.family_id}
                type='button'
                aria-pressed={isSelected}
                onClick={() => {
                  setFamilyId(isSelected ? 'all' : family.family_id)
                  scrollToCatalog()
                }}
                className={`group relative min-h-44 cursor-pointer overflow-hidden rounded-2xl text-left text-white shadow-sm ring-offset-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[#0D9488] sm:min-h-52 ${
                  isSelected ? 'ring-3 ring-[#0D9488] shadow-md' : ''
                }`}
              >
                <ProductPhoto
                  src={family.image}
                  alt={family.family_name}
                  className='absolute inset-0 transition duration-500 group-hover:scale-105'
                />
                <div
                  className={`absolute inset-0 transition-opacity ${
                    isSelected
                      ? 'bg-gradient-to-t from-[#0D9488]/90 via-[#12304A]/45 to-black/15'
                      : 'bg-gradient-to-t from-[#0B1E30]/90 via-black/25 to-transparent'
                  }`}
                />
                <div className='absolute top-3 right-3 left-3 flex items-center justify-between gap-1'>
                  <span className='rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider backdrop-blur-md'>
                    {family.family_id}
                  </span>
                  {isSelected && (
                    <span className='grid size-5 place-items-center rounded-full bg-white text-[#0D9488] shadow-xs'>
                      <Check className='size-3 stroke-[3]' />
                    </span>
                  )}
                </div>
                <div className='absolute inset-x-3.5 bottom-3.5'>
                  <span className='block text-sm leading-5 font-extrabold sm:text-base'>{family.family_name}</span>
                  <span className='mt-0.5 block text-[11px] font-medium text-white/80'>{count} articles</span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Catalog Section */}
      <section ref={catalogRef} id='catalogue' className='scroll-mt-36' aria-labelledby='catalog-heading'>
        <div className='flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-bold tracking-[0.18em] text-[#0D9488] uppercase'>La sélection Atlas</p>
            <div className='mt-1.5 flex items-center gap-3'>
              <h2 id='catalog-heading' className='text-2xl font-extrabold tracking-tight text-[#12304A] sm:text-3xl'>
                Nos produits
              </h2>
              <span className='rounded-full bg-[#0D9488]/10 px-3 py-1 text-xs font-bold text-[#0D9488]'>
                {filteredProducts.length} {filteredProducts.length > 1 ? 'produits' : 'produit'}
              </span>
            </div>
          </div>
          <button
            type='button'
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className='inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 shadow-xs transition hover:border-[#0D9488]/40 hover:text-[#0D9488] disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto'
          >
            <SlidersHorizontal className='size-3.5' />
            Réinitialiser les filtres
          </button>
        </div>

        {/* Filter Card */}
        <div className='mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5'>
          <div className='mb-4 flex items-center gap-2 text-xs font-extrabold tracking-wider text-slate-500 uppercase'>
            <SlidersHorizontal className='size-4 text-[#0D9488]' />
            Affiner la collection
          </div>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-5'>
            <label className='relative block'>
              <span className='mb-1.5 block text-xs font-bold text-slate-600'>Public cible</span>
              <select
                value={audience}
                onChange={(event) => setAudience(event.target.value as AudienceFilter)}
                className='h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 pr-9 text-sm font-medium text-[#12304A] outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/15'
              >
                {audienceOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-slate-400' />
            </label>

            <label className='relative block'>
              <span className='mb-1.5 block text-xs font-bold text-slate-600'>Famille sportive</span>
              <select
                value={familyId}
                onChange={(event) => setFamilyId(event.target.value)}
                className='h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 pr-9 text-sm font-medium text-[#12304A] outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/15'
              >
                <option value='all'>Toutes les familles</option>
                {sportsFamilies.map((family) => (
                  <option key={family.family_id} value={family.family_id}>
                    {family.family_name}
                  </option>
                ))}
              </select>
              <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-slate-400' />
            </label>

            <label className='relative block'>
              <span className='mb-1.5 block text-xs font-bold text-slate-600'>Catégorie</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as CategoryFilter)}
                className='h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 pr-9 text-sm font-medium text-[#12304A] outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/15'
              >
                <option value='all'>Toutes les catégories</option>
                {productCategories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
                <option value='materials-accessories'>Matériels et accessoires</option>
              </select>
              <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-slate-400' />
            </label>

            <label className='relative block' id='brands-filter'>
              <span className='mb-1.5 block text-xs font-bold text-slate-600'>Marque</span>
              <select
                ref={brandFilterRef}
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className='h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 pr-9 text-sm font-medium text-[#12304A] outline-none transition focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/15'
              >
                <option value='all'>Toutes les marques</option>
                {catalogBrands.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-slate-400' />
            </label>

            <label className='relative block'>
              <span className='mb-1.5 block text-xs font-bold text-slate-600'>Recherche par nom</span>
              <Search className='pointer-events-none absolute top-[2.4rem] left-3 size-4 text-slate-400' />
              <input
                type='search'
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder='Ex. chaussures, ballon…'
                className='h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-sm text-[#12304A] outline-none transition placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:ring-2 focus:ring-[#0D9488]/15'
              />
            </label>
          </div>

          <div className='mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex flex-wrap gap-2' aria-label='Filtrer par public cible'>
              {audienceOptions.map((option) => (
                <button
                  key={option}
                  type='button'
                  aria-pressed={audience === option}
                  onClick={() => setAudience(option)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    audience === option
                      ? 'bg-[#12304A] text-white shadow-xs'
                      : 'border border-slate-200 bg-slate-50/70 text-slate-600 hover:border-[#0D9488]/40 hover:text-[#12304A]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <label className='relative flex items-center gap-2 text-xs font-bold text-slate-500'>
              <ArrowDownWideNarrow className='size-4 text-[#0D9488]' />
              <span className='sr-only'>Trier les produits</span>
              <select
                value={priceOrder}
                onChange={(event) => setPriceOrder(event.target.value as PriceOrder)}
                className='h-10 min-w-48 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-8 pl-3 text-xs font-bold text-[#12304A] outline-none transition focus:border-[#0D9488] focus:bg-white'
              >
                <option value='featured'>Tri : sélection</option>
                <option value='ascending'>Prix : croissant</option>
                <option value='descending'>Prix : décroissant</option>
              </select>
              <ChevronDown className='pointer-events-none absolute right-3 size-4 text-slate-400' />
            </label>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className='mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {filteredProducts.map((product) => {
              const isFavorite = favoriteIds.includes(product.product_id)

              return (
                <article
                  key={product.product_id}
                  className='group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#0D9488]/40 hover:shadow-lg'
                >
                  <div>
                    <div className='relative overflow-hidden rounded-xl bg-slate-100'>
                      <button
                        type='button'
                        onClick={() => setSelectedProduct(product)}
                        aria-label={`Voir le détail de ${product.product_name}`}
                        className='block w-full cursor-pointer text-left'
                      >
                        <ProductPhoto
                          src={product.image}
                          alt={product.product_name}
                          fallbackSrc={
                            sportsFamilies.find((family) => family.family_id === product.family_id)?.image
                          }
                          className='relative aspect-[4/4.3] w-full transition duration-500 group-hover:scale-[1.04]'
                        />
                      </button>
                      <span className='absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-[#12304A] uppercase shadow-xs backdrop-blur-sm'>
                        {product.family_id}
                      </span>
                      <button
                        type='button'
                        onClick={() => toggleFavorite(product.product_id)}
                        aria-label={
                          isFavorite
                            ? `Retirer ${product.product_name} des favoris`
                            : `Ajouter ${product.product_name} aux favoris`
                        }
                        aria-pressed={isFavorite}
                        className={`absolute top-2.5 right-2.5 grid size-9 cursor-pointer place-items-center rounded-full bg-white/95 shadow-xs backdrop-blur-sm transition hover:scale-105 ${
                          isFavorite ? 'text-rose-500' : 'text-slate-600 hover:text-[#0D9488]'
                        }`}
                      >
                        <Heart className={`size-[18px] ${isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type='button'
                        onClick={() => setSelectedProduct(product)}
                        className='absolute right-2.5 bottom-2.5 inline-flex translate-y-2 cursor-pointer items-center gap-1.5 rounded-full bg-[#12304A] px-3.5 py-2 text-xs font-bold text-white opacity-0 shadow-md transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 hover:bg-[#0D9488]'
                      >
                        <ShoppingBag className='size-3.5' />
                        <span>Aperçu rapide</span>
                      </button>
                    </div>

                    <div className='px-1 pt-3.5'>
                      <div className='flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase'>
                        <span className='truncate'>
                          {product.brand} <span className='px-1 text-slate-300'>/</span> {product.category}
                        </span>
                        <span className='shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-slate-600'>
                          {product.target_audience}
                        </span>
                      </div>
                      <button
                        type='button'
                        onClick={() => setSelectedProduct(product)}
                        className='mt-1.5 block w-full cursor-pointer truncate text-left text-sm font-bold text-[#12304A] transition hover:text-[#0D9488]'
                      >
                        {product.product_name}
                      </button>
                    </div>
                  </div>

                  <div className='mt-3 flex items-center justify-between gap-2 border-t border-slate-100 px-1 pt-2.5'>
                    <span className='text-base font-extrabold text-[#12304A] tabular-nums'>
                      {formatPrice(product)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        product.availability
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          product.availability ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {product.availability ? 'Disponible' : 'Indisponible'}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className='mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center shadow-xs'>
            <Search className='mx-auto size-8 text-slate-300' />
            <h3 className='mt-3 text-lg font-extrabold text-[#12304A]'>Aucun produit trouvé</h3>
            <p className='mt-1 text-sm text-slate-500'>Modifiez vos filtres ou réinitialisez la recherche.</p>
            <button
              type='button'
              onClick={resetFilters}
              className='mt-4 cursor-pointer rounded-full bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0f766e]'
            >
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </section>

      <footer className='flex flex-col justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center'>
        <span>Atlas Retail 360 · Une collection pour tous les mouvements.</span>
        <span>{catalogProducts.length} références · Prix affichés en euros</span>
      </footer>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          className='fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200'
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null)
          }}
        >
          <section
            role='dialog'
            aria-modal='true'
            aria-labelledby='product-dialog-title'
            className='relative grid max-h-[90vh] w-full max-w-4xl overflow-auto rounded-3xl border border-slate-200 bg-white shadow-2xl md:grid-cols-2'
          >
            <button
              type='button'
              onClick={() => setSelectedProduct(null)}
              aria-label='Fermer le détail du produit'
              className='absolute top-3.5 right-3.5 z-10 grid size-10 cursor-pointer place-items-center rounded-full bg-white/95 text-[#12304A] shadow-md transition hover:bg-slate-100'
            >
              <X className='size-5' />
            </button>
            <ProductPhoto
              src={selectedProduct.image}
              alt={selectedProduct.product_name}
              fallbackSrc={
                sportsFamilies.find((family) => family.family_id === selectedProduct.family_id)?.image
              }
              className='relative min-h-64 bg-slate-100 md:min-h-[480px]'
            />
            <div className='flex flex-col justify-center p-6 sm:p-9'>
              <span className='inline-flex w-fit items-center rounded-full bg-[#0D9488]/10 px-3 py-1 text-[11px] font-extrabold tracking-[0.14em] text-[#0D9488] uppercase'>
                {selectedProduct.family_id} · {selectedProduct.family_name}
              </span>
              <h2 id='product-dialog-title' className='mt-3 text-2xl leading-tight font-black text-[#12304A] sm:text-3xl'>
                {selectedProduct.product_name}
              </h2>
              <p className='mt-2 text-sm font-semibold text-slate-500'>
                {selectedProduct.brand} <span className='px-1 text-slate-300'>/</span> {selectedProduct.category}
              </p>
              <p className='mt-5 text-sm leading-6 text-slate-600'>{selectedProduct.description}</p>
              <dl className='mt-6 grid grid-cols-2 gap-4 border-y border-slate-200 py-4 text-sm'>
                <div>
                  <dt className='text-xs font-semibold text-slate-500'>Public cible</dt>
                  <dd className='mt-1 font-bold text-[#12304A]'>{selectedProduct.target_audience}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-slate-500'>Disponibilité</dt>
                  <dd className='mt-1 inline-flex items-center gap-1.5 font-bold text-[#12304A]'>
                    {selectedProduct.availability ? (
                      <Check className='size-4 text-emerald-600' />
                    ) : (
                      <X className='size-4 text-slate-400' />
                    )}
                    {selectedProduct.availability ? 'Disponible' : 'Indisponible'}
                  </dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-slate-500'>Référence</dt>
                  <dd className='mt-1 font-mono text-xs font-bold text-[#12304A]'>{selectedProduct.product_id}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-slate-500'>Famille</dt>
                  <dd className='mt-1 font-bold text-[#12304A]'>{selectedProduct.family_name}</dd>
                </div>
              </dl>
              <div className='mt-5 flex items-center justify-between gap-4'>
                <span className='text-2xl font-black text-[#12304A] tabular-nums'>
                  {formatPrice(selectedProduct)}
                </span>
                <button
                  type='button'
                  onClick={() => toggleFavorite(selectedProduct.product_id)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition ${
                    favoriteIds.includes(selectedProduct.product_id)
                      ? 'border-rose-200 bg-rose-50 text-rose-600'
                      : 'border-slate-300 text-[#12304A] hover:border-[#0D9488] hover:text-[#0D9488]'
                  }`}
                >
                  <Heart
                    className={`size-4 ${
                      favoriteIds.includes(selectedProduct.product_id) ? 'fill-rose-500 text-rose-500' : ''
                    }`}
                  />
                  {favoriteIds.includes(selectedProduct.product_id) ? 'Enregistré' : 'Favoris'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
