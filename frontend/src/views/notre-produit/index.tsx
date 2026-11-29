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
    <div
      className={`overflow-hidden bg-neutral-100 ${className}`}
    >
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

      return matchesAudience && matchesFamily && matchesCategory && matchesBrand && matchesSearch
    })

    if (priceOrder === 'ascending') return filtered.sort((left, right) => left.price - right.price)
    if (priceOrder === 'descending') return filtered.sort((left, right) => right.price - left.price)

    return filtered
  }, [audience, brand, category, familyId, priceOrder, query])

  const hasActiveFilters =
    audience !== 'Tous' ||
    familyId !== 'all' ||
    category !== 'all' ||
    brand !== 'all' ||
    query !== '' ||
    priceOrder !== 'featured'

  function resetFilters() {
    setAudience('Tous')
    setFamilyId('all')
    setCategory('all')
    setBrand('all')
    setQuery('')
    setPriceOrder('featured')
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
    <div className='-mx-4 -my-6 min-h-screen bg-white text-[#171717] sm:-mx-6 lg:-mx-8'>
      <nav
        aria-label='Navigation de la boutique'
        className='sticky top-16 z-30 border-b border-black/10 bg-white/95 backdrop-blur'
      >
        <div className='mx-auto flex max-w-[90rem] items-center gap-6 overflow-x-auto px-4 py-3 text-[11px] font-extrabold tracking-[0.12em] sm:gap-8 sm:px-6 lg:px-8'>
          <Link className='shrink-0 text-neutral-500 transition hover:text-[#ED1C24]' href='/home'>
            ACCUEIL
          </Link>
          <a className='shrink-0 border-b-2 border-[#ED1C24] py-1 text-[#ED1C24]' href='#catalog-hero' aria-current='page'>
            NOTRE PRODUIT
          </a>
          {productAudiences.map((option) => (
            <button
              key={option}
              type='button'
              onClick={() => chooseAudience(option)}
              className={`shrink-0 py-1 transition hover:text-[#ED1C24] ${
                audience === option ? 'text-[#ED1C24]' : 'text-neutral-500'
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
            className='shrink-0 py-1 text-neutral-500 transition hover:text-[#ED1C24]'
          >
            MARQUES
          </button>
          <button
            type='button'
            onClick={() => {
              setCategory('materials-accessories')
              scrollToCatalog()
            }}
            className={`shrink-0 whitespace-nowrap py-1 transition hover:text-[#ED1C24] ${
              category === 'materials-accessories' ? 'text-[#ED1C24]' : 'text-neutral-500'
            }`}
          >
            MATÉRIELS ET ACCESSOIRES
          </button>
        </div>
      </nav>

      <div className='mx-auto max-w-[90rem] px-4 pb-16 sm:px-6 lg:px-8'>
        <section
          id='catalog-hero'
          className='relative isolate mt-5 flex min-h-[340px] scroll-mt-36 items-end overflow-hidden rounded-2xl bg-[#171717] sm:min-h-[420px] lg:min-h-[470px]'
        >
          <ProductPhoto
            src={sportsFamilies[0].image}
            alt='Terrain de sport et collection Atlas Retail 360'
            className='absolute inset-0 -z-20 scale-100 bg-cover bg-center'
          />
          <div className='absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/55 to-black/10' />
          <div className='max-w-3xl p-6 text-white sm:p-10 lg:p-14'>
            <span className='inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] uppercase backdrop-blur'>
              <span className='size-1.5 rounded-full bg-[#ED1C24]' />
              Atlas Retail 360 · Sport & mouvement
            </span>
            <h1 className='mt-5 max-w-2xl text-4xl leading-[1.05] font-black tracking-tight sm:text-5xl lg:text-6xl'>
              Découvrez notre collection sportive
            </h1>
            <p className='mt-4 max-w-xl text-sm leading-6 text-white/80 sm:text-base'>
              Des équipements sélectionnés pour bouger, progresser et partager votre passion, quel que soit votre terrain de jeu.
            </p>
            <button
              type='button'
              onClick={scrollToCatalog}
              className='mt-7 inline-flex items-center gap-3 rounded-full bg-[#ED1C24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#c9151c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
            >
              Explorer la collection <ArrowRight className='size-4' />
            </button>
          </div>
          <div className='absolute right-8 top-8 hidden rounded-full border border-white/30 bg-black/20 px-4 py-2 text-xs font-semibold text-white backdrop-blur sm:block'>
            6 univers · {catalogProducts.length} essentiels
          </div>
        </section>

        <section className='mt-10 sm:mt-14' aria-labelledby='families-heading'>
          <div className='mb-5 flex items-end justify-between gap-4'>
            <div>
              <p className='text-xs font-bold tracking-[0.18em] text-[#ED1C24] uppercase'>À chacun son terrain</p>
              <h2 id='families-heading' className='mt-2 text-2xl font-black tracking-tight sm:text-3xl'>
                Explorez nos univers sportifs
              </h2>
            </div>
            <button
              type='button'
              onClick={() => {
                setFamilyId('all')
                scrollToCatalog()
              }}
              className='hidden items-center gap-2 text-sm font-bold text-neutral-600 transition hover:text-[#ED1C24] sm:flex'
            >
              Tout voir <ArrowRight className='size-4' />
            </button>
          </div>

          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6'>
            {sportsFamilies.map((family) => {
              const isSelected = familyId === family.family_id

              return (
                <button
                  key={family.family_id}
                  type='button'
                  aria-pressed={isSelected}
                  onClick={() => {
                    setFamilyId(isSelected ? 'all' : family.family_id)
                    scrollToCatalog()
                  }}
                  className={`group relative min-h-40 overflow-hidden rounded-xl text-left text-white ring-offset-2 transition focus-visible:outline-2 focus-visible:outline-[#ED1C24] sm:min-h-48 ${
                    isSelected ? 'ring-2 ring-[#ED1C24]' : ''
                  }`}
                >
                  <ProductPhoto
                    src={family.image}
                    alt={family.family_name}
                    className='absolute inset-0 transition duration-500 group-hover:scale-105'
                  />
                  <div className='absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent' />
                  <span className='absolute left-3 top-3 rounded-full bg-white/15 px-2 py-1 text-[10px] font-extrabold tracking-wider backdrop-blur'>
                    {family.family_id}
                  </span>
                  <span className='absolute inset-x-3 bottom-3 text-sm leading-5 font-extrabold sm:text-base'>
                    {family.family_name}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section ref={catalogRef} id='catalogue' className='mt-12 scroll-mt-36 sm:mt-16' aria-labelledby='catalog-heading'>
          <div className='flex flex-col gap-5 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='text-xs font-bold tracking-[0.18em] text-[#ED1C24] uppercase'>La sélection Atlas</p>
              <h2 id='catalog-heading' className='mt-2 text-2xl font-black tracking-tight sm:text-3xl'>
                Nos produits
              </h2>
              <p className='mt-1 text-sm text-neutral-500'>
                {filteredProducts.length} {filteredProducts.length > 1 ? 'produits trouvés' : 'produit trouvé'}
              </p>
            </div>
            <button
              type='button'
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              className='inline-flex items-center gap-2 self-start text-sm font-bold text-neutral-500 transition hover:text-[#ED1C24] disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto'
            >
              <SlidersHorizontal className='size-4' />
              Réinitialiser les filtres
            </button>
          </div>

          <div className='mt-5 rounded-2xl border border-neutral-200 bg-[#fafafa] p-4 sm:p-5'>
            <div className='mb-4 flex items-center gap-2 text-xs font-extrabold tracking-wider text-neutral-500 uppercase'>
              <SlidersHorizontal className='size-4 text-[#ED1C24]' />
              Affiner la collection
            </div>
            <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-5'>
              <label className='relative block'>
                <span className='mb-1.5 block text-xs font-bold text-neutral-600'>Public cible</span>
                <select
                  value={audience}
                  onChange={(event) => setAudience(event.target.value as AudienceFilter)}
                  className='h-11 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-3 pr-9 text-sm outline-none transition focus:border-[#ED1C24] focus:ring-2 focus:ring-red-100'
                >
                  {audienceOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-neutral-500' />
              </label>

              <label className='relative block'>
                <span className='mb-1.5 block text-xs font-bold text-neutral-600'>Famille sportive</span>
                <select
                  value={familyId}
                  onChange={(event) => setFamilyId(event.target.value)}
                  className='h-11 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-3 pr-9 text-sm outline-none transition focus:border-[#ED1C24] focus:ring-2 focus:ring-red-100'
                >
                  <option value='all'>Toutes les familles</option>
                  {sportsFamilies.map((family) => (
                    <option key={family.family_id} value={family.family_id}>{family.family_name}</option>
                  ))}
                </select>
                <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-neutral-500' />
              </label>

              <label className='relative block'>
                <span className='mb-1.5 block text-xs font-bold text-neutral-600'>Catégorie</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value as CategoryFilter)}
                  className='h-11 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-3 pr-9 text-sm outline-none transition focus:border-[#ED1C24] focus:ring-2 focus:ring-red-100'
                >
                  <option value='all'>Toutes les catégories</option>
                  {productCategories.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                  <option value='materials-accessories'>Matériels et accessoires</option>
                </select>
                <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-neutral-500' />
              </label>

              <label className='relative block' id='brands-filter'>
                <span className='mb-1.5 block text-xs font-bold text-neutral-600'>Marque</span>
                <select
                  ref={brandFilterRef}
                  value={brand}
                  onChange={(event) => setBrand(event.target.value)}
                  className='h-11 w-full appearance-none rounded-lg border border-neutral-200 bg-white px-3 pr-9 text-sm outline-none transition focus:border-[#ED1C24] focus:ring-2 focus:ring-red-100'
                >
                  <option value='all'>Toutes les marques</option>
                  {catalogBrands.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                <ChevronDown className='pointer-events-none absolute right-3 bottom-3 size-4 text-neutral-500' />
              </label>

              <label className='relative block'>
                <span className='mb-1.5 block text-xs font-bold text-neutral-600'>Recherche par nom</span>
                <Search className='pointer-events-none absolute top-[2.4rem] left-3 size-4 text-neutral-400' />
                <input
                  type='search'
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder='Ex. chaussures, ballon…'
                  className='h-11 w-full rounded-lg border border-neutral-200 bg-white pr-3 pl-9 text-sm outline-none transition placeholder:text-neutral-400 focus:border-[#ED1C24] focus:ring-2 focus:ring-red-100'
                />
              </label>
            </div>

            <div className='mt-3 flex flex-col gap-3 border-t border-neutral-200 pt-3 sm:flex-row sm:items-center sm:justify-between'>
              <div className='flex flex-wrap gap-2' aria-label='Filtrer par public cible'>
                {audienceOptions.map((option) => (
                  <button
                    key={option}
                    type='button'
                    aria-pressed={audience === option}
                    onClick={() => setAudience(option)}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      audience === option
                        ? 'bg-[#171717] text-white'
                        : 'border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              <label className='relative flex items-center gap-2 text-xs font-bold text-neutral-500'>
                <ArrowDownWideNarrow className='size-4' />
                <span className='sr-only'>Trier les produits</span>
                <select
                  value={priceOrder}
                  onChange={(event) => setPriceOrder(event.target.value as PriceOrder)}
                  className='h-10 min-w-48 appearance-none rounded-lg border border-neutral-200 bg-white py-2 pr-8 pl-3 text-sm font-semibold text-neutral-700 outline-none focus:border-[#ED1C24]'
                >
                  <option value='featured'>Tri : sélection</option>
                  <option value='ascending'>Prix : croissant</option>
                  <option value='descending'>Prix : décroissant</option>
                </select>
                <ChevronDown className='pointer-events-none absolute right-3 size-4 text-neutral-500' />
              </label>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className='mt-6 grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
              {filteredProducts.map((product) => {
                const isFavorite = favoriteIds.includes(product.product_id)

                return (
                  <article key={product.product_id} className='group min-w-0'>
                    <div className='relative overflow-hidden rounded-xl bg-[#f2f2f2]'>
                      <button
                        type='button'
                        onClick={() => setSelectedProduct(product)}
                        aria-label={`Voir le détail de ${product.product_name}`}
                        className='block w-full text-left'
                      >
                        <ProductPhoto
                          src={product.image}
                          alt={product.product_name}
                          fallbackSrc={
                            sportsFamilies.find((family) => family.family_id === product.family_id)?.image
                          }
                          className='relative aspect-[4/4.5] w-full transition duration-500 group-hover:scale-[1.03]'
                        />
                      </button>
                      <span className='absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold tracking-wide text-neutral-700 uppercase'>
                        {product.family_id}
                      </span>
                      <button
                        type='button'
                        onClick={() => toggleFavorite(product.product_id)}
                        aria-label={isFavorite ? `Retirer ${product.product_name} des favoris` : `Ajouter ${product.product_name} aux favoris`}
                        aria-pressed={isFavorite}
                        className={`absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-white/95 transition hover:scale-105 ${
                          isFavorite ? 'text-[#ED1C24]' : 'text-neutral-700'
                        }`}
                      >
                        <Heart className={`size-[18px] ${isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type='button'
                        onClick={() => setSelectedProduct(product)}
                        className='absolute right-3 bottom-3 inline-flex translate-y-2 items-center gap-2 rounded-full bg-white px-3.5 py-2.5 text-xs font-bold opacity-0 shadow-md transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100'
                      >
                        <ShoppingBag className='size-4' /> Détails
                      </button>
                    </div>
                    <div className='pt-3'>
                      <div className='flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider text-neutral-500 uppercase'>
                        <span className='truncate'>{product.brand} <span className='px-1 text-neutral-300'>/</span> {product.category}</span>
                        <span className='shrink-0'>{product.target_audience}</span>
                      </div>
                      <button
                        type='button'
                        onClick={() => setSelectedProduct(product)}
                        className='mt-1 block w-full truncate text-left text-sm font-bold transition hover:text-[#ED1C24]'
                      >
                        {product.product_name}
                      </button>
                      <div className='mt-2 flex items-center justify-between gap-2'>
                        <span className='text-sm font-extrabold'>{formatPrice(product)}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${product.availability ? 'text-emerald-700' : 'text-neutral-400'}`}>
                          <span className={`size-1.5 rounded-full ${product.availability ? 'bg-emerald-600' : 'bg-neutral-400'}`} />
                          {product.availability ? 'Disponible' : 'Indisponible'}
                        </span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className='mt-8 rounded-2xl border border-dashed border-neutral-300 px-5 py-16 text-center'>
              <Search className='mx-auto size-8 text-neutral-300' />
              <h3 className='mt-3 text-lg font-extrabold'>Aucun produit trouvé</h3>
              <p className='mt-1 text-sm text-neutral-500'>Modifiez vos filtres ou réinitialisez la recherche.</p>
              <button
                type='button'
                onClick={resetFilters}
                className='mt-4 rounded-full bg-[#ED1C24] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#c9151c]'
              >
                Réinitialiser les filtres
              </button>
            </div>
          )}
        </section>

        <footer className='mt-14 flex flex-col justify-between gap-3 border-t border-neutral-200 pt-5 text-xs text-neutral-500 sm:flex-row sm:items-center'>
          <span>Atlas Retail 360 · Une collection pour tous les mouvements.</span>
          <span>{catalogProducts.length} références · Prix affichés en euros</span>
        </footer>
      </div>

      {selectedProduct && (
        <div
          className='fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm'
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null)
          }}
        >
          <section
            role='dialog'
            aria-modal='true'
            aria-labelledby='product-dialog-title'
            className='relative grid max-h-[90vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white shadow-2xl md:grid-cols-2'
          >
            <button
              type='button'
              onClick={() => setSelectedProduct(null)}
              aria-label='Fermer le détail du produit'
              className='absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-full bg-white text-neutral-800 shadow-md transition hover:bg-neutral-100'
            >
              <X className='size-5' />
            </button>
            <ProductPhoto
              src={selectedProduct.image}
              alt={selectedProduct.product_name}
              fallbackSrc={
                sportsFamilies.find((family) => family.family_id === selectedProduct.family_id)?.image
              }
              className='relative min-h-64 bg-neutral-100 md:min-h-[480px]'
            />
            <div className='flex flex-col justify-center p-6 sm:p-9'>
              <span className='text-xs font-extrabold tracking-[0.16em] text-[#ED1C24] uppercase'>
                {selectedProduct.family_id} · {selectedProduct.family_name}
              </span>
              <h2 id='product-dialog-title' className='mt-3 text-2xl leading-tight font-black sm:text-3xl'>
                {selectedProduct.product_name}
              </h2>
              <p className='mt-2 text-sm font-semibold text-neutral-500'>
                {selectedProduct.brand} <span className='px-1 text-neutral-300'>/</span> {selectedProduct.category}
              </p>
              <p className='mt-5 text-sm leading-6 text-neutral-600'>{selectedProduct.description}</p>
              <dl className='mt-6 grid grid-cols-2 gap-4 border-y border-neutral-200 py-4 text-sm'>
                <div>
                  <dt className='text-xs font-semibold text-neutral-500'>Public cible</dt>
                  <dd className='mt-1 font-bold'>{selectedProduct.target_audience}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-neutral-500'>Disponibilité</dt>
                  <dd className='mt-1 inline-flex items-center gap-1.5 font-bold'>
                    {selectedProduct.availability ? <Check className='size-4 text-emerald-600' /> : <X className='size-4 text-neutral-400' />}
                    {selectedProduct.availability ? 'Disponible' : 'Indisponible'}
                  </dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-neutral-500'>Référence</dt>
                  <dd className='mt-1 font-mono text-xs font-bold'>{selectedProduct.product_id}</dd>
                </div>
                <div>
                  <dt className='text-xs font-semibold text-neutral-500'>Famille</dt>
                  <dd className='mt-1 font-bold'>{selectedProduct.family_name}</dd>
                </div>
              </dl>
              <div className='mt-5 flex items-center justify-between gap-4'>
                <span className='text-2xl font-black'>{formatPrice(selectedProduct)}</span>
                <button
                  type='button'
                  onClick={() => toggleFavorite(selectedProduct.product_id)}
                  className='inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2.5 text-sm font-bold transition hover:border-[#ED1C24] hover:text-[#ED1C24]'
                >
                  <Heart
                    className={`size-4 ${
                      favoriteIds.includes(selectedProduct.product_id) ? 'fill-[#ED1C24] text-[#ED1C24]' : ''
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
