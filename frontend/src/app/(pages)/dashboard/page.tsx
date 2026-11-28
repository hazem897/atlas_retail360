'use client'

import { useState, useEffect } from 'react'

import {
  Store,
  Package,
  TrendingUp,
  ShoppingCart,
  Users,
  RotateCcw,
  Globe2,
  AlertTriangle,
  ArrowUpRight,
  ShieldCheck,
  Layers
} from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'

import { apiFetch } from '@/lib/api'

export default function DashboardPage() {
  const { t, locale } = useLocale()
  const formattingLocale = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch('/analytics/dashboard')
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData(resData)
        }

        setLoading(false)
      })
      .catch((err) => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <div className='flex flex-col items-center gap-3'>
          <div className='size-10 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent' />
          <p className='text-sm font-semibold text-[#12304A]'>{t("Consolidation des données Atlas Retail 360...")}</p>
        </div>
      </div>
    )
  }

  const kpis = data?.kpis || {}

  return (
    <div className='space-y-8 pb-12'>
      {/* Bannière de Bienvenue Décisionnelle */}
      <div className='relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#12304A] via-[#12304A] to-[#0D9488] p-8 text-white shadow-lg'>
        <div className='relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6'>
          <div>
            <div className='inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold backdrop-blur-md text-[#F59E0B]'>
              <ShieldCheck className='size-4' />
              <span>{t("Session Haute Sécurité 2FA Active")}</span>
            </div>
            <h1 className='mt-3 text-3xl font-extrabold tracking-tight'>
              {t("Atlas Retail")} <span className='text-[#0D9488]'>{t('360')}</span> {t('&bull; Pilotage Stratégique')}
            </h1>
            <p className='mt-1 text-slate-200 text-sm max-w-2xl'>
              {t("Plateforme décisionnelle d'articles de sport à dimension internationale. Consolidation financière multidevises (TND, EUR, CHF &rarr; EUR).")}
            </p>
          </div>
          <div className='flex items-center gap-3'>
            <div className='rounded-xl bg-white/10 p-4 backdrop-blur-md text-right border border-white/10'>
              <div className='text-xs font-semibold uppercase tracking-wider text-slate-300'>{t("Slogan Officiel")}</div>
              <div className='text-base font-bold text-[#F59E0B]'>{t('« Sport. Plus loin ensemble. »')}</div>
            </div>
          </div>
        </div>
        <div className='absolute -right-12 -bottom-12 size-64 rounded-full bg-[#0D9488]/20 blur-3xl' />
      </div>

      {/* KPI Cards Grid */}
      <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'>
        {/* Chiffre d'Affaires */}
        <div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'>
          <div className='flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-wider text-[#334155]'>{t("Chiffre d'Affaires")}</span>
            <div className='rounded-lg bg-emerald-100 p-2 text-emerald-700'>
              <TrendingUp className='size-4' />
            </div>
          </div>
          <div className='mt-4 flex items-baseline gap-1'>
            <span className='text-2xl font-extrabold text-[#12304A]'>
              {kpis.revenueEur?.toLocaleString(formattingLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className='text-sm font-bold text-[#0D9488]'>€</span>
          </div>
          <div className='mt-2 flex items-center text-xs font-semibold text-emerald-600'>
            <ArrowUpRight className='size-3.5 mr-0.5' />
            <span>{t("Consolidé en EUR")}</span>
          </div>
        </div>

        {/* Commandes */}
        <div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'>
          <div className='flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-wider text-[#334155]'>{t("Commandes")}</span>
            <div className='rounded-lg bg-blue-100 p-2 text-blue-700'>
              <ShoppingCart className='size-4' />
            </div>
          </div>
          <div className='mt-4 text-2xl font-extrabold text-[#12304A]'>{kpis.orders?.toLocaleString(formattingLocale)}</div>
          <p className='mt-2 text-xs font-medium text-slate-500'>{t("Omnicanal (Boutiques & Web)")}</p>
        </div>

        {/* Magasins Physiques */}
        <div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'>
          <div className='flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-wider text-[#334155]'>{t("Réseau Magasins")}</span>
            <div className='rounded-lg bg-indigo-100 p-2 text-indigo-700'>
              <Store className='size-4' />
            </div>
          </div>
          <div className='mt-4 text-2xl font-extrabold text-[#12304A]'>{kpis.stores?.toLocaleString(formattingLocale)}</div>
          <p className='mt-2 text-xs font-medium text-slate-500'>{t("12 physiques + 1 eCommerce")}</p>
        </div>

        {/* Références Produits */}
        <div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'>
          <div className='flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-wider text-[#334155]'>{t("Références Articles")}</span>
            <div className='rounded-lg bg-teal-100 p-2 text-teal-700'>
              <Package className='size-4' />
            </div>
          </div>
          <div className='mt-4 text-2xl font-extrabold text-[#12304A]'>{t('~1 000')}</div>
          <p className='mt-2 text-xs font-medium text-slate-500'>{t("6 Familles sportives")}</p>
        </div>

        {/* Clients Actifs */}
        <div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'>
          <div className='flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-wider text-[#334155]'>{t("Clients Enregistrés")}</span>
            <div className='rounded-lg bg-amber-100 p-2 text-amber-700'>
              <Users className='size-4' />
            </div>
          </div>
          <div className='mt-4 text-2xl font-extrabold text-[#12304A]'>{kpis.customers?.toLocaleString(formattingLocale)}</div>
          <p className='mt-2 text-xs font-medium text-slate-500'>{t("Fidélité internationale")}</p>
        </div>

        {/* Retours & Remboursements */}
        <div className='rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow'>
          <div className='flex items-center justify-between'>
            <span className='text-xs font-bold uppercase tracking-wider text-[#334155]'>{t("Retours / SAV")}</span>
            <div className='rounded-lg bg-rose-100 p-2 text-rose-700'>
              <RotateCcw className='size-4' />
            </div>
          </div>
          <div className='mt-4 text-2xl font-extrabold text-[#12304A]'>
            {kpis.refundsEur?.toLocaleString(formattingLocale, { minimumFractionDigits: 2 })} €
          </div>
          <p className='mt-2 text-xs font-medium text-rose-600'>{t('Taux de retour < 2%')}</p>
        </div>
      </div>

      {/* Grid 2 Colonnes : Performance Pays & Magasins */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        {/* Performance par Pays */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-5 flex items-center justify-between'>
            <div className='flex items-center gap-2.5'>
              <div className='rounded-lg bg-[#12304A]/10 p-2 text-[#12304A]'>
                <Globe2 className='size-5' />
              </div>
              <div>
                <h3 className='text-base font-bold text-[#111827]'>{t("Performance Internationale")}</h3>
                <p className='text-xs text-slate-500'>{t("Tunisie (TND), France (EUR), Suisse (CHF)")}</p>
              </div>
            </div>
            <span className='rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#12304A]'>
              {t("Consolidé EUR")}
            </span>
          </div>

          <div className='space-y-4'>
            {data?.salesByCountry?.map((c: any) => {
              const amount = parseFloat(c.total_eur)
              const percent = kpis.revenueEur > 0 ? (amount / kpis.revenueEur) * 100 : 0

              return (
                <div key={c.country} className='space-y-1.5'>
                  <div className='flex items-center justify-between text-sm font-semibold'>
                    <div className='flex items-center gap-2'>
                      <span className='font-bold text-[#12304A]'>{c.country}</span>
                      <span className='text-xs text-slate-400'>({c.orders_count?.toLocaleString(formattingLocale)} {t('commandes')})</span>
                    </div>
                    <span className='text-[#0D9488]'>
                      {amount.toLocaleString(formattingLocale, { minimumFractionDigits: 2 })} €
                    </span>
                  </div>
                  <div className='h-2.5 w-full overflow-hidden rounded-full bg-slate-100'>
                    <div
                      className='h-full rounded-full bg-gradient-to-r from-[#12304A] to-[#0D9488]'
                      style={{ width: `${Math.max(percent, 8)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Répartition par Familles d'Articles */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-5 flex items-center justify-between'>
            <div className='flex items-center gap-2.5'>
              <div className='rounded-lg bg-[#0D9488]/10 p-2 text-[#0D9488]'>
                <Layers className='size-5' />
              </div>
              <div>
                <h3 className='text-base font-bold text-[#111827]'>{t("6 Familles d'Articles de Sport")}</h3>
                <p className='text-xs text-slate-500'>{t("Niveaux de stocks et couverture")}</p>
              </div>
            </div>
            <span className='rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#0D9488]'>
              {t("Catalogue 360")}
            </span>
          </div>

          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
            {data?.salesByFamily?.map((f: any) => (
              <div
                key={f.family_name}
                className='flex flex-col justify-between rounded-lg border border-slate-100 bg-[#F4F6F8] p-3.5 transition-all hover:bg-slate-100'
              >
                <div className='text-xs font-bold text-[#12304A] line-clamp-1'>{f.family_name}</div>
                <div className='mt-2 flex items-baseline justify-between'>
                  <span className='text-lg font-extrabold text-[#0D9488]'>{f.total_stock?.toLocaleString(formattingLocale)}</span>
                  <span className='text-[10px] font-semibold text-slate-500'>{t("en stock")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tableau des Top Magasins et Alertes Stocks */}
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Table Magasins */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h3 className='text-base font-bold text-[#111827]'>{t("Réseau des 12 Magasins & E-Commerce")}</h3>
              <p className='text-xs text-slate-500'>{t("Activité commerciale consolidée")}</p>
            </div>
          </div>

          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600'>
                <tr>
                  <th className='px-4 py-3'>{t("Magasin")}</th>
                  <th className='px-4 py-3'>{t("Ville / Pays")}</th>
                  <th className='px-4 py-3'>{t("Devise Locale")}</th>
                  <th className='px-4 py-3 text-right'>{t("CA Consolidé (€)")}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {data?.salesByStore?.map((s: any, idx: number) => (
                  <tr key={idx} className='hover:bg-slate-50 transition-colors'>
                    <td className='px-4 py-3 font-semibold text-[#12304A]'>{s.name}</td>
                    <td className='px-4 py-3 text-slate-600'>
                      {s.city}, {s.country}
                    </td>
                    <td className='px-4 py-3'>
                      <span className='rounded bg-slate-200 px-2 py-0.5 text-xs font-bold text-[#334155]'>
                        {s.currency}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-right font-bold text-[#0D9488]'>
                      {parseFloat(s.total_eur).toLocaleString(formattingLocale, { minimumFractionDigits: 2 })} €
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alertes Réapprovisionnement */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-4 flex items-center gap-2'>
            <div className='rounded-lg bg-amber-100 p-2 text-[#F59E0B]'>
              <AlertTriangle className='size-5' />
            </div>
            <div>
              <h3 className='text-base font-bold text-[#111827]'>{t("Alertes Stocks")}</h3>
              <p className='text-xs text-slate-500'>{t("Produits prioritaires à réapprovisionner")}</p>
            </div>
          </div>

          <div className='space-y-3'>
            {data?.lowStockAlerts?.map((item: any) => (
              <div
                key={item.sku}
                className='flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50/50 p-3'
              >
                <div>
                  <div className='text-xs font-bold text-[#12304A] line-clamp-1'>{item.name}</div>
                  <div className='text-[11px] text-slate-500 font-mono'>{t('SKU:')} {item.sku}</div>
                </div>
                <div className='text-right'>
                  <span className='rounded-md bg-amber-200 px-2 py-0.5 text-xs font-bold text-amber-900'>
                    {item.stock_quantity?.toLocaleString(formattingLocale)} {t('unités')}
                  </span>
                  <div className='text-[10px] text-slate-400 mt-0.5'>{t('Sécurité:')} {item.safety_stock}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
