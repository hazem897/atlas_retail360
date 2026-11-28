'use client'

import { useState, useEffect } from 'react'

import { MapPin, Globe, Building, CheckCircle2 } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'

import { apiFetch } from '@/lib/api'

export default function StoresPage() {
  const { t, locale } = useLocale()
  const formattingLocale = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const [stores, setStores] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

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
          {stores.map((store) => (
            <div
              key={store.id}
              className='flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'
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

                <h3 className='mt-3 text-base font-bold text-[#111827]'>{store.name}</h3>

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

              <div className='mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs'>
                <span className='text-slate-400'>{t("Responsable :")}</span>
                <span className='font-semibold text-[#12304A]'>{store.manager_name}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
