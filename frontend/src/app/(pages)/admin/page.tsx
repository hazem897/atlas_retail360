'use client'

import { useState, useEffect } from 'react'

import { Key, History, Loader2, MailCheck, Send, Trash2, UserPlus } from 'lucide-react'

import { useLocale } from '@/contexts/LocaleContext'

import { apiFetch } from '@/lib/api'
import { ExportDropdown } from '@/components/shared/ExportDropdown'
import type { ColumnDefinition } from '@/lib/export-utils'

export default function AdminPage() {
  const { t, locale } = useLocale()
  const formattingLocale = locale === 'fr' ? 'fr-FR' : 'en-GB'
  const [attempts, setAttempts] = useState<any[]>([])
  const [audits, setAudits] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [zones, setZones] = useState<any[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'MANAGER' | 'ZONE_MANAGER'>('MANAGER')
  const [selectedZones, setSelectedZones] = useState<string[]>([])
  const [creating, setCreating] = useState(false)
  const [message, setMessage] = useState('')
  const [messageIsError, setMessageIsError] = useState(false)
  const [resendingId, setResendingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    apiFetch('/admin/audit')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAttempts(data.attempts)
          setAudits(data.audits)
        }
      })
      .catch((error) => console.error('Erreur de chargement des journaux:', error))
    apiFetch('/admin/users')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setUsers(data.users)
      })
    apiFetch('/admin/zones')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setZones(data.zones)
      })
  }, [])

  const attemptsColumns: ColumnDefinition<any>[] = [
    {
      header: t('Date / Heure'),
      key: 'attempted_at',
      format: (val) => (val ? new Date(val).toLocaleString(formattingLocale) : ''),
    },
    {
      header: t('Email'),
      key: 'email',
    },
    {
      header: t('Statut'),
      key: 'is_successful',
      format: (val) => (val ? t('Succès') : t('Échec')),
    },
    {
      header: t('Détail'),
      key: 'failure_reason',
      format: (val) => val || t('Authentifié'),
    },
  ]

  const auditsColumns: ColumnDefinition<any>[] = [
    {
      header: t('Date'),
      key: 'created_at',
      format: (val) => (val ? new Date(val).toLocaleString(formattingLocale) : ''),
    },
    {
      header: t('Admin'),
      key: 'admin_name',
      format: (val) => val || t('Système'),
    },
    {
      header: t('Action'),
      key: 'action',
    },
    {
      header: t('Entité'),
      key: 'entity',
    },
    {
      header: t('Adresse IP'),
      key: 'ip_address',
      format: (val) => val || '',
    },
  ]

  const resendCredentials = async (userId: number) => {
    setResendingId(userId)
    setMessage('')
    setMessageIsError(false)

    try {
      const res = await apiFetch(`/admin/users/${userId}/resend-credentials`, { method: 'POST' })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setMessage(data.message || `${t('Le renvoi a échoué (HTTP')} ${res.status}).`)
        setMessageIsError(true)

        return
      }

      setMessage(data.message || t('Les accès ont été envoyés par email.'))
    } catch (error) {
      console.error('Erreur réseau lors du renvoi des accès:', error)
      setMessage(t('Impossible de contacter le serveur. Vérifiez que le backend est démarré.'))
      setMessageIsError(true)
    } finally {
      setResendingId(null)
    }
  }

  const deleteUser = async (user: any) => {
    if (!window.confirm(`${t('Supprimer définitivement le compte de')} ${user.name} (${user.email}) ?`)) return

    setDeletingId(user.id)
    setMessage('')
    setMessageIsError(false)

    try {
      const res = await apiFetch(`/admin/users/${user.id}`, { method: 'DELETE' })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setMessage(data.message || `${t('La suppression a échoué (HTTP')} ${res.status}).`)
        setMessageIsError(true)

        return
      }

      setUsers((current) => current.filter((item) => item.id !== user.id))
      setMessage(data.message || t('Utilisateur supprimé.'))
    } catch (error) {
      console.error('Erreur réseau lors de la suppression:', error)
      setMessage(t('Impossible de contacter le serveur. Vérifiez que le backend est démarré.'))
      setMessageIsError(true)
    } finally {
      setDeletingId(null)
    }
  }

  const createUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCreating(true)
    setMessage('')
    setMessageIsError(false)

    try {
      const zonesPayload =
        role === 'ZONE_MANAGER'
          ? selectedZones.map((value) => {
              const [country, city = ''] = value.split('|')

              return { country, city }
            })
          : []

      const res = await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({ name, email, role, zones: zonesPayload }),
      })

      const data = await res.json()

      if (!res.ok || !data.success) {
        setMessage(data.message || t('Impossible de créer l’utilisateur.'))
        setMessageIsError(true)

        if (data.user) {
          setUsers((current) => [data.user, ...current.filter((user) => user.id !== data.user.id)])
          setName('')
          setEmail('')
          setRole('MANAGER')
          setSelectedZones([])
        }

        return
      }

      setMessage(data.message)
      setName('')
      setEmail('')
      setRole('MANAGER')
      setSelectedZones([])
      setUsers((current) => [data.user, ...current])
    } catch (error) {
      console.error('Erreur réseau lors de la création du compte:', error)
      setMessage(t('Impossible de contacter le serveur. Vérifiez que le backend est démarré.'))
      setMessageIsError(true)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className='space-y-6 pb-12'>
      <div className='flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-extrabold tracking-tight text-[#12304A]'>
            {t('Administration & Sécurité 2FA')}
          </h1>
          <p className='text-sm text-[#334155]'>
            {t("Supervision des sessions, tentatives d'authentification et journal d'audit décisionnel.")}
          </p>
        </div>
        <div className='flex items-center gap-2'>
          <span className='rounded-full bg-[#12304A] px-3.5 py-1 text-xs font-bold text-white'>
            {t('Comptes : Hazem & Maha')}
          </span>
        </div>
      </div>

      {message && (
        <p
          role={messageIsError ? 'alert' : 'status'}
          aria-live={messageIsError ? 'assertive' : 'polite'}
          className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-semibold shadow-sm ${
            messageIsError
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {!messageIsError && <MailCheck aria-hidden='true' className='mt-0.5 size-4 shrink-0' />}
          {message}
        </p>
      )}

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        <form
          onSubmit={createUser}
          aria-busy={creating}
          className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md'
        >
          <div className='border-b border-slate-100 bg-gradient-to-r from-[#f0fdfa] via-white to-white p-6'>
            <div className='flex items-center gap-3'>
              <span className='flex size-11 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm'>
                <UserPlus aria-hidden='true' className='size-5' />
              </span>
              <div>
                <h3 className='text-base font-bold text-[#12304A]'>{t('Créer un utilisateur')}</h3>
                <p className='mt-1 text-xs text-slate-600'>
                  {t('Les identifiants temporaires seront envoyés par e-mail.')}
                </p>
              </div>
            </div>
          </div>
          <div className='grid gap-4 p-6 sm:grid-cols-2'>
            <label className='text-xs font-bold text-slate-700'>
              {t('Nom complet')}
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                autoComplete='name'
                className='mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20'
              />
            </label>
            <label className='text-xs font-bold text-slate-700'>
              {t("Email")}
              <input
                type='email'
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete='email'
                className='mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20'
              />
            </label>
            <label className='text-xs font-bold text-slate-700 sm:col-span-2'>
              {t("Rôle")}
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as 'MANAGER' | 'ZONE_MANAGER')}
                className='mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm transition-colors focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20'
              >
                <option value='MANAGER'>{t("Manager — accès à toutes les données")}</option>
                <option value='ZONE_MANAGER'>{t("Responsable de zone — accès limité")}</option>
              </select>
            </label>
            {role === 'ZONE_MANAGER' && (
              <fieldset className='sm:col-span-2'>
                <legend className='mb-2 text-xs font-bold text-slate-700'>{t('Zones accessibles')}</legend>
                <div className='grid max-h-36 grid-cols-2 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/70 p-3'>
                  {zones.map((zone) => {
                    const value = `${zone.country}|${zone.city}`

                    return (
                      <label key={value} className='flex items-center gap-2 text-xs text-slate-700'>
                        <input
                          type='checkbox'
                          checked={selectedZones.includes(value)}
                          onChange={(event) =>
                            setSelectedZones((current) =>
                              event.target.checked
                                ? [...current, value]
                                : current.filter((item) => item !== value)
                            )
                          }
                        />
                        {zone.country} — {zone.city}
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            )}
          </div>
          <button
            type='submit'
            disabled={creating}
            className='mx-6 mb-6 inline-flex min-h-11 w-[calc(100%-3rem)] items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#0b7f75] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 sm:w-auto'
          >
            {creating ? <Loader2 aria-hidden='true' className='size-4 animate-spin' /> : <Send aria-hidden='true' className='size-4' />}
            {creating ? t('Création et envoi en cours...') : t('Créer et envoyer les accès')}
          </button>
        </form>

        <div className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>
          <div className='border-b border-slate-100 p-6'>
            <h3 className='text-base font-bold text-[#12304A]'>{t('Manager & responsables de zone')}</h3>
            <p className='mt-1 text-xs text-slate-600'>{t("Renvoyez les identifiants par e-mail ou gérez les comptes existants.")}</p>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='border-b border-slate-200 bg-slate-50'>
                <tr>
                  <th className='p-2.5'>{t("Utilisateur")}</th>
                  <th className='p-2.5'>{t("Rôle")}</th>
                  <th className='p-2.5'>{t("Zones")}</th>
                  <th className='p-2.5'>{t("Actions")}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {users.map((user) => (
                  <tr key={user.id} className='transition-colors hover:bg-slate-50/80'>
                    <td className='p-2.5'>
                      <span className='block font-bold text-[#12304A]'>{user.name}</span>
                      <span className='text-slate-500'>{user.email}</span>
                    </td>
                    <td className='p-2.5'>{user.role === 'ZONE_MANAGER' ? t('Zone Manager') : t('Manager')}</td>
                    <td className='p-2.5'>
                      {user.role === 'MANAGER'
                        ? t('Toutes les zones')
                        : user.zones?.map((zone: any) => `${zone.country}${zone.city ? ` — ${zone.city}` : ''}`).join(', ')}
                    </td>
                    <td className='p-2.5'>
                      <div className='flex min-w-36 flex-col gap-2'>
                        <button
                          type='button'
                          onClick={() => resendCredentials(user.id)}
                          disabled={resendingId !== null || deletingId !== null}
                          aria-label={`${t('Renvoyer les accès à')} ${user.email}`}
                          className='inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#0D9488]/40 bg-white px-2.5 py-2 text-[11px] font-bold text-[#0D9488] transition-colors hover:bg-[#f0fdfa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60'
                        >
                          {resendingId === user.id ? (
                            <Loader2 aria-hidden='true' className='size-3.5 animate-spin' />
                          ) : (
                            <Send aria-hidden='true' className='size-3.5' />
                          )}
                          {resendingId === user.id ? t('Envoi en cours...') : t('Renvoyer les accès')}
                        </button>
                        <button
                          type='button'
                          onClick={() => deleteUser(user)}
                          disabled={resendingId !== null || deletingId !== null}
                          className='inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60'
                        >
                          <Trash2 className='size-3.5' />
                          {deletingId === user.id ? t('Suppression...') : t('Supprimer')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        {/* Tentatives de connexion */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <Key className='size-5 text-[#0D9488]' />
              <h3 className='text-base font-bold text-[#111827]'>{t("Journal des Connexions")}</h3>
            </div>
            <div className='flex items-center gap-3'>
              <span className='text-xs text-slate-500 hidden sm:inline'>{t("Temps réel")}</span>
              <ExportDropdown
                data={attempts}
                columns={attemptsColumns}
                filename='journal_des_connexions'
                title={t('Journal des Connexions')}
                label={t('Télécharger')}
              />
            </div>
          </div>

          <div className='overflow-x-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='border-b border-slate-200 bg-slate-50 uppercase text-slate-600 font-semibold'>
                <tr>
                  <th className='p-2.5'>{t("Date / Heure")}</th>
                  <th className='p-2.5'>{t("Email")}</th>
                  <th className='p-2.5'>{t("Statut")}</th>
                  <th className='p-2.5'>{t("Détail")}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {attempts.map((item, idx) => (
                  <tr key={idx} className='hover:bg-slate-50'>
                    <td className='p-2.5 text-slate-500 whitespace-nowrap'>
                      {new Date(item.attempted_at).toLocaleString(formattingLocale)}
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
                        {item.is_successful ? t('Succès') : t('Échec')}
                      </span>
                    </td>
                    <td className='p-2.5 text-slate-600'>{item.failure_reason || t('Authentifié')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
            <div className='flex items-center gap-2'>
              <History className='size-5 text-[#F59E0B]' />
              <h3 className='text-base font-bold text-[#111827]'>{t("Audit Logs & Événements")}</h3>
            </div>
            <div className='flex items-center gap-3'>
              <span className='text-xs text-slate-500 hidden sm:inline'>{t("Traçabilité")}</span>
              <ExportDropdown
                data={audits}
                columns={auditsColumns}
                filename='audit_logs_evenements'
                title={t('Audit Logs & Événements')}
                label={t('Télécharger')}
              />
            </div>
          </div>

          <div className='overflow-x-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='border-b border-slate-200 bg-slate-50 uppercase text-slate-600 font-semibold'>
                <tr>
                  <th className='p-2.5'>{t("Date")}</th>
                  <th className='p-2.5'>{t("Admin")}</th>
                  <th className='p-2.5'>{t("Action")}</th>
                  <th className='p-2.5'>{t("Entité")}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {audits.map((a, idx) => (
                  <tr key={idx} className='hover:bg-slate-50'>
                    <td className='p-2.5 text-slate-500 whitespace-nowrap'>
                      {new Date(a.created_at).toLocaleString(formattingLocale)}
                    </td>
                    <td className='p-2.5 font-bold text-[#12304A]'>{a.admin_name || t('Système')}</td>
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
