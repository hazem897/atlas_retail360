'use client'

import { useState, useEffect } from 'react'

import { MapPin, Globe, Building, CheckCircle2, ExternalLink, Globe2, X } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'

import { apiFetch } from '@/lib/api'

const DIGITAL_STORE_URL = 'https://atlas-360-digital-store.vercel.app/'

export default function StoresPage() {
  const { t, locale } = useLocale()
  const formattingLocale = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const [stores, setStores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalStore, setModalStore] = useState<any | null>(null)

  useEffect(() => {
    apiFetch('/stores')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setStores(data.stores)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className='space-y-6 pb-12'>
      <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold tracking-tight text-[#12304A]'>
            {t("Réseau Magasins & E-Commerce")}
          </h1>
          <p className='text-sm text-[#334155]'>
            {t("12 points de vente physiques en Tunisie, France et Suisse + 1 plateforme eCommerce internationale.")}
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <span className='rounded-full bg-[#0D9488]/10 px-3 py-1 text-xs font-bold text-[#0D9488]'>
            {t('13 Sites Opérationnels')}
          </span>
        </div>
      </div>

      {loading ? (
        <div className='flex h-64 items-center justify-center text-sm text-slate-500'>{t("Chargement des magasins...")}</div>
      ) : (
        <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {stores.map((store) => {
            const isDigitalStore = store.code === 'WEB-INT-01' || store.type === 'ECOMMERCE'

            return (
              <div
                key={store.id}
                onClick={() => {
                  if (isDigitalStore) setModalStore(store)
                }}
                className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 ${
                  isDigitalStore
                    ? 'cursor-pointer hover:border-[#0D9488] hover:shadow-lg hover:ring-2 hover:ring-[#0D9488]/20 group'
                    : 'hover:shadow-md'
                }`}
              >
                <div>
                  <div className='flex items-center justify-between'>
                    <span className='rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-bold text-[#12304A]'>
                      {store.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        store.type === 'ECOMMERCE'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      <CheckCircle2 className='size-3' />
                      {store.type === 'ECOMMERCE'
                        ? t('ECOMMERCE')
                        : store.type === 'PHYSICAL'
                          ? t('PHYSICAL')
                          : store.type}
                    </span>
                  </div>

                  <div className='mt-3 flex items-start justify-between gap-2'>
                    <h3 className='text-base font-bold text-[#111827] group-hover:text-[#0D9488] transition-colors'>
                      {store.name}
                    </h3>
                    {isDigitalStore && (
                      <span className='inline-flex items-center gap-1 rounded-md bg-[#0D9488]/10 px-2 py-0.5 text-[10px] font-bold text-[#0D9488]'>
                        <Globe2 className='size-3' />
                        {t('En ligne')}
                      </span>
                    )}
                  </div>

                  <div className='mt-3 space-y-1.5 text-xs text-[#334155]'>
                    <div className='flex items-center gap-2'>
                      <MapPin className='size-3.5 text-slate-400' />
                      <span>
                        {store.city}, <strong>{store.country}</strong>
                      </span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Globe className='size-3.5 text-slate-400' />
                      <span>
                        {t("Devise locale :")} <strong>{store.currency}</strong> ({t('Taux:')} {Number(store.exchange_rate_to_eur).toLocaleString(formattingLocale)} €)
                      </span>
                    </div>
                    {store.surface_m2 > 0 && (
                      <div className='flex items-center gap-2'>
                        <Building className='size-3.5 text-slate-400' />
                        <span>{t('Surface de vente :')} {Number(store.surface_m2).toLocaleString(formattingLocale)} m²</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className='mt-4 pt-3 border-t border-slate-100'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='text-slate-400'>{t("Responsable :")}</span>
                    <span className='font-semibold text-[#12304A]'>{store.manager_name}</span>
                  </div>

                  {isDigitalStore && (
                    <div className='mt-3 flex items-center gap-2'>
                      <button
                        type='button'
                        onClick={(e) => {
                          e.stopPropagation()
                          setModalStore(store)
                        }}
                        className='flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#12304A] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1a4468] shadow-sm cursor-pointer'
                      >
                        <Globe2 className='size-3.5 text-[#2DD4BF]' />
                        <span>{t('Aperçu du site')}</span>
                      </button>
                      <a
                        href={DIGITAL_STORE_URL}
                        target='_blank'
                        rel='noopener noreferrer'
                        onClick={(e) => e.stopPropagation()}
                        className='inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0D9488] bg-[#0D9488]/10 px-3 py-2 text-xs font-bold text-[#0D9488] transition-colors hover:bg-[#0D9488] hover:text-white cursor-pointer'
                        title={t('Ouvrir le site officiel dans un nouvel onglet')}
                      >
                        <ExternalLink className='size-3.5' />
                        <span className='hidden sm:inline'>{t('Visiter')}</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Modal d'aperçu de la boutique en ligne */}
      {modalStore && (
        <div
          role='dialog'
          aria-modal='true'
          className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in duration-200'
          onClick={() => setModalStore(null)}
        >
          <div
            className='relative flex flex-col w-full max-w-5xl h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden'
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className='flex items-center justify-between px-5 py-3.5 bg-[#12304A] text-white border-b border-slate-700'>
              <div className='flex items-center gap-3'>
                <div className='flex size-9 items-center justify-center rounded-lg bg-[#0D9488]/20 border border-[#0D9488]/40'>
                  <Globe2 className='size-5 text-[#2DD4BF]' />
                </div>
                <div>
                  <div className='flex items-center gap-2'>
                    <h2 className='text-sm sm:text-base font-bold text-white'>{modalStore.name}</h2>
                    <span className='rounded bg-[#0D9488] px-2 py-0.5 text-[10px] font-bold text-white'>
                      {modalStore.code}
                    </span>
                  </div>
                  <p className='text-xs text-slate-300 font-mono hidden sm:block'>
                    {DIGITAL_STORE_URL}
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-2'>
                <a
                  href={DIGITAL_STORE_URL}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0f766e] px-3.5 py-1.5 text-xs font-bold text-white transition-colors shadow-sm'
                >
                  <ExternalLink className='size-3.5' />
                  <span>{t('Ouvrir le site officiel')}</span>
                </a>
                <button
                  type='button'
                  onClick={() => setModalStore(null)}
                  className='rounded-lg p-1.5 text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer'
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
            <div className='flex items-center justify-between px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-500'>
              <span>
                {t('Plateforme eCommerce officielle')} &bull; Atlas Retail 360
              </span>
              <a
                href={DIGITAL_STORE_URL}
                target='_blank'
                rel='noopener noreferrer'
                className='font-bold text-[#0D9488] hover:underline flex items-center gap-1'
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
