'use client'

import { useState, useEffect } from 'react'
import { Shield, Key, History, UserCheck, AlertTriangle } from 'lucide-react'

export default function AdminPage() {
  const [attempts, setAttempts] = useState<any[]>([])
  const [audits, setAudits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/audit')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAttempts(data.attempts)
          setAudits(data.audits)
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className='space-y-6 pb-12'>
      <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold tracking-tight text-[#12304A]'>
            Administration & Sécurité 2FA
          </h1>
          <p className='text-sm text-[#334155]'>
            Supervision des sessions, tentatives d'authentification et journal d'audit décisionnel.
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <span className='rounded-full bg-[#12304A] px-3.5 py-1 text-xs font-bold text-white'>
            Comptes : Hazem & Maha
          </span>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        {/* Tentatives de connexion */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-4 flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Key className='size-5 text-[#0D9488]' />
              <h3 className='text-base font-bold text-[#111827]'>Journal des Connexions</h3>
            </div>
            <span className='text-xs text-slate-500'>Temps réel</span>
          </div>

          <div className='overflow-x-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='border-b border-slate-200 bg-slate-50 uppercase text-slate-600 font-semibold'>
                <tr>
                  <th className='p-2.5'>Date / Heure</th>
                  <th className='p-2.5'>Email</th>
                  <th className='p-2.5'>Statut</th>
                  <th className='p-2.5'>Détail</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {attempts.map((item, idx) => (
                  <tr key={idx} className='hover:bg-slate-50'>
                    <td className='p-2.5 text-slate-500 whitespace-nowrap'>
                      {new Date(item.attempted_at).toLocaleString('fr-FR')}
                    </td>
                    <td className='p-2.5 font-semibold text-[#12304A]'>{item.email}</td>
                    <td className='p-2.5'>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.is_successful
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {item.is_successful ? 'Succès' : 'Échec'}
                      </span>
                    </td>
                    <td className='p-2.5 text-slate-600'>{item.failure_reason || 'Authentifié'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-4 flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <History className='size-5 text-[#F59E0B]' />
              <h3 className='text-base font-bold text-[#111827]'>Audit Logs & Événements</h3>
            </div>
            <span className='text-xs text-slate-500'>Traçabilité</span>
          </div>

          <div className='overflow-x-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='border-b border-slate-200 bg-slate-50 uppercase text-slate-600 font-semibold'>
                <tr>
                  <th className='p-2.5'>Date</th>
                  <th className='p-2.5'>Admin</th>
                  <th className='p-2.5'>Action</th>
                  <th className='p-2.5'>Entité</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {audits.map((a, idx) => (
                  <tr key={idx} className='hover:bg-slate-50'>
                    <td className='p-2.5 text-slate-500 whitespace-nowrap'>
                      {new Date(a.created_at).toLocaleString('fr-FR')}
                    </td>
                    <td className='p-2.5 font-bold text-[#12304A]'>{a.admin_name || 'Système'}</td>
                    <td className='p-2.5'>
                      <span className='rounded bg-blue-50 px-2 py-0.5 text-blue-700 font-semibold'>
                        {a.action}
                      </span>
                    </td>
                    <td className='p-2.5 text-slate-600'>{a.entity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
