'use client'

import { BarChart3, ExternalLink, ShieldCheck, FileSpreadsheet, Presentation } from 'lucide-react'

export default function ReportsPage() {
  return (
    <div className='space-y-6 pb-12'>
      <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold tracking-tight text-[#12304A]'>
            Rapports Décisionnels & Intégration Power BI
          </h1>
          <p className='text-sm text-[#334155]'>
            Tableaux de bord analytiques d'Atlas Retail 360 pour la soutenance de Master.
          </p>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Card Power BI */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 space-y-4'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='flex size-10 items-center justify-center rounded-xl bg-[#F59E0B]/10 text-[#F59E0B]'>
                <BarChart3 className='size-6' />
              </div>
              <div>
                <h3 className='text-base font-bold text-[#111827]'>Espace Power BI Embedded</h3>
                <p className='text-xs text-slate-500'>Consolidation financière & Datamart Retail 360</p>
              </div>
            </div>
            <span className='rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 border border-amber-200'>
              Production BI
            </span>
          </div>

          {/* Cadre d'intégration Power BI */}
          <div className='relative flex h-96 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center'>
            <Presentation className='size-12 text-[#12304A]/40 mb-3' />
            <h4 className='text-sm font-bold text-[#12304A]'>Visualisation Power BI Prête à l'Embarquement</h4>
            <p className='mt-1 max-w-md text-xs text-[#334155]'>
              Connecteur direct avec le modèle de données PostgreSQL <code>Altas_Retail</code> (schémas en étoile : ventes, magasins, produits, clients).
            </p>
            <div className='mt-5 flex flex-wrap gap-2 justify-center'>
              <span className='rounded bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200'>
                12 Magasins Physiques
              </span>
              <span className='rounded bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200'>
                Multi-devises (TND, EUR, CHF)
              </span>
              <span className='rounded bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200'>
                6 Familles Sportives
              </span>
            </div>
          </div>
        </div>

        {/* Info Architecture BI */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4'>
          <h3 className='text-base font-bold text-[#12304A]'>Architecture Décisionnelle</h3>
          <p className='text-xs text-[#334155] leading-relaxed'>
            Atlas Retail 360 combine une architecture applicative Next.js haute performance avec un entrepôt PostgreSQL temps réel, garantissant :
          </p>
          <ul className='space-y-2.5 text-xs text-[#334155]'>
            <li className='flex items-start gap-2'>
              <ShieldCheck className='size-4 text-[#0D9488] shrink-0 mt-0.5' />
              <span>Double authentification (2FA OTP) pour sécuriser l'accès aux données financières stratégiques.</span>
            </li>
            <li className='flex items-start gap-2'>
              <ShieldCheck className='size-4 text-[#0D9488] shrink-0 mt-0.5' />
              <span>Audit logs complets des connexions et des transactions commerciales.</span>
            </li>
            <li className='flex items-start gap-2'>
              <ShieldCheck className='size-4 text-[#0D9488] shrink-0 mt-0.5' />
              <span>Consolidation en Euro respectant les taux de change dynamiques.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
