'use client'

import { useState, useEffect } from 'react'

import { AlertCircle } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'

import { apiFetch } from '@/lib/api'

export default function ProductsPage() {
  const { t, locale } = useLocale()
  const formattingLocale = locale === 'fr' ? 'fr-FR' : 'en-GB'

  const formatPrice = (value: string | number) =>
    new Intl.NumberFormat(formattingLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
      Number(value)
    )

  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/products')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProducts(data.products)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className='space-y-6 pb-12'>
      <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold tracking-tight text-[#12304A]'>
            {t("Catalogue Produits & Articles de Sport")}
          </h1>
          <p className='text-sm text-[#334155]'>
            {t("~1 000 références structurées en 6 familles d'équipements sportifs internationaux.")}
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <span className='rounded-full bg-[#12304A] px-3.5 py-1 text-xs font-bold text-white'>
            {products.length.toLocaleString(formattingLocale)} {t('Articles Référencés')}
          </span>
        </div>
      </div>

      {loading ? (
        <div className='flex h-64 items-center justify-center text-sm text-slate-500'>{t("Chargement du catalogue...")}</div>
      ) : (
        <div className='rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600'>
                <tr>
                  <th className='px-5 py-3.5'>{t("SKU / Réf")}</th>
                  <th className='px-5 py-3.5'>{t("Désignation de l'Article")}</th>
                  <th className='px-5 py-3.5'>{t("Famille Sportive")}</th>
                  <th className='px-5 py-3.5 text-right'>{t("Prix de Vente (EUR)")}</th>
                  <th className='px-5 py-3.5 text-right'>{t("Prix de Revient (EUR)")}</th>
                  <th className='px-5 py-3.5 text-center'>{t("Stock Disponible")}</th>
                  <th className='px-5 py-3.5 text-center'>{t("Statut")}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {products.map((item) => (
                  <tr key={item.id} className='hover:bg-slate-50/80 transition-colors'>
                    <td className='px-5 py-3.5 font-mono text-xs font-bold text-[#12304A]'>{item.sku}</td>
                    <td className='px-5 py-3.5 font-semibold text-[#111827]'>{item.name}</td>
                    <td className='px-5 py-3.5'>
                      <span className='inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#12304A]'>
                        <span className='size-2 rounded-full' style={{ backgroundColor: item.family_color || '#0D9488' }} />
                        {item.family_name}
                      </span>
                    </td>
                    <td className='px-5 py-3.5 text-right font-bold text-[#0D9488]'>
                      {formatPrice(item.base_price_eur)} €
                    </td>
                    <td className='px-5 py-3.5 text-right text-slate-500 font-medium'>
                      {formatPrice(item.cost_price_eur)} €
                    </td>
                    <td className='px-5 py-3.5 text-center font-bold'>
                      <span className={item.stock_quantity <= item.safety_stock ? 'text-amber-600' : 'text-slate-800'}>
                        {item.stock_quantity?.toLocaleString(formattingLocale)}
                      </span>
                    </td>
                    <td className='px-5 py-3.5 text-center'>
                      {item.stock_quantity <= item.safety_stock ? (
                        <span className='inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 border border-amber-200'>
                          <AlertCircle className='size-3' /> {t("Réappro")}
                        </span>
                      ) : (
                        <span className='inline-flex items-center rounded bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200'>
                          {t("En Stock")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
