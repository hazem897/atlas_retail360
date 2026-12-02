'use client'

import { useEffect, useState } from 'react'

import {
  AlertCircle,
  AlertTriangle,
  History,
  Key,
  Loader2,
  MailCheck,
  MapPin,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'

import { ExportDropdown } from '@/components/shared/ExportDropdown'
import { useLocale } from '@/contexts/LocaleContext'
import { apiFetch } from '@/lib/api'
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
  const [userToDelete, setUserToDelete] = useState<any | null>(null)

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
      setUserToDelete(null)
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
      {/* Hero Header */}
      <header className='relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F263B] via-[#12304A] to-[#0D9488] p-6 text-white shadow-xl sm:p-8'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-15'
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className='relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between'>
          <div>
            <div className='inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-teal-100 backdrop-blur-sm'>
              <ShieldCheck className='size-3.5 text-[#2DD4BF]' />
              <span>{t('Comptes : Hazem & Maha')}</span>
            </div>
            <h1 className='mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl'>
              {t('Administration & Sécurité 2FA')}
            </h1>
            <p className='mt-1.5 max-w-2xl text-sm text-slate-200/95'>
              {t("Supervision des sessions, tentatives d'authentification et journal d'audit décisionnel.")}
            </p>
          </div>

          <div className='grid grid-cols-3 gap-3 sm:gap-4'>
            <div className='rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm'>
              <p className='text-[11px] font-semibold tracking-wide text-teal-200 uppercase'>{t('Utilisateurs')}</p>
              <p className='mt-1 text-xl font-extrabold tabular-nums sm:text-2xl'>{users.length}</p>
            </div>
            <div className='rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm'>
              <p className='text-[11px] font-semibold tracking-wide text-teal-200 uppercase'>{t('Connexions')}</p>
              <p className='mt-1 text-xl font-extrabold tabular-nums sm:text-2xl'>{attempts.length}</p>
            </div>
            <div className='rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm'>
              <p className='text-[11px] font-semibold tracking-wide text-teal-200 uppercase'>{t('Événements')}</p>
              <p className='mt-1 text-xl font-extrabold tabular-nums sm:text-2xl'>{audits.length}</p>
            </div>
          </div>
        </div>
        <div className='pointer-events-none absolute -right-12 -bottom-20 size-60 rounded-full bg-[#2DD4BF]/20 blur-3xl' />
      </header>

      {/* Feedback Banner */}
      {message && (
        <p
          role={messageIsError ? 'alert' : 'status'}
          aria-live={messageIsError ? 'assertive' : 'polite'}
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3.5 text-sm font-semibold shadow-sm ${
            messageIsError
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {messageIsError ? (
            <AlertCircle aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-rose-600' />
          ) : (
            <MailCheck aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-[#0D9488]' />
          )}
          <span>{message}</span>
        </p>
      )}

      {/* Create User & Users Management */}
      <div className='grid grid-cols-1 gap-6 xl:grid-cols-2'>
        <form
          onSubmit={createUser}
          aria-busy={creating}
          className='flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md'
        >
          <div>
            <div className='border-b border-slate-100 bg-gradient-to-r from-[#f0fdfa] via-white to-white p-6'>
              <div className='flex items-center gap-3.5'>
                <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm shadow-[#0D9488]/25'>
                  <UserPlus aria-hidden='true' className='size-5' />
                </span>
                <div>
                  <h3 className='text-base font-bold text-[#12304A]'>{t('Créer un utilisateur')}</h3>
                  <p className='mt-0.5 text-xs text-slate-500'>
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
                  placeholder='Hazem Khaled'
                  autoComplete='name'
                  className='mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#12304A] transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20'
                />
              </label>
              <label className='text-xs font-bold text-slate-700'>
                {t('Email')}
                <input
                  type='email'
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder='nom@atlasretail.com'
                  autoComplete='email'
                  className='mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#12304A] transition-colors placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20'
                />
              </label>
              <label className='text-xs font-bold text-slate-700 sm:col-span-2'>
                {t('Rôle')}
                <select
                  value={role}
                  onChange={(event) => setRole(event.target.value as 'MANAGER' | 'ZONE_MANAGER')}
                  className='mt-1.5 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm font-medium text-[#12304A] transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20'
                >
                  <option value='MANAGER'>{t('Manager — accès à toutes les données')}</option>
                  <option value='ZONE_MANAGER'>{t('Responsable de zone — accès limité')}</option>
                </select>
              </label>

              {role === 'ZONE_MANAGER' && (
                <fieldset className='sm:col-span-2'>
                  <legend className='mb-2 text-xs font-bold text-slate-700'>{t('Zones accessibles')}</legend>
                  <div className='grid max-h-40 grid-cols-1 gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-2'>
                    {zones.map((zone) => {
                      const value = `${zone.country}|${zone.city}`
                      const checked = selectedZones.includes(value)

                      return (
                        <label
                          key={value}
                          className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                            checked
                              ? 'border-[#0D9488] bg-emerald-50/70 text-[#12304A]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          <input
                            type='checkbox'
                            checked={checked}
                            className='accent-[#0D9488]'
                            onChange={(event) =>
                              setSelectedZones((current) =>
                                event.target.checked
                                  ? [...current, value]
                                  : current.filter((item) => item !== value)
                              )
                            }
                          />
                          <span className='truncate'>
                            {zone.country} — {zone.city}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>
              )}
            </div>
          </div>

          <div className='px-6 pb-6'>
            <button
              type='submit'
              disabled={creating}
              className='inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#12304A] to-[#0D9488] px-5 py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-110 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-70 sm:w-auto'
            >
              {creating ? (
                <Loader2 aria-hidden='true' className='size-4 animate-spin' />
              ) : (
                <Send aria-hidden='true' className='size-4' />
              )}
              {creating ? t('Création et envoi en cours...') : t('Créer et envoyer les accès')}
            </button>
          </div>
        </form>

        {/* Users List Card (sans scroll horizontal gênant) */}
        <div className='flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md'>
          <div className='flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-white p-6'>
            <div className='flex items-center gap-3.5'>
              <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#12304A] text-white shadow-sm'>
                <Users aria-hidden='true' className='size-5' />
              </span>
              <div>
                <h3 className='text-base font-bold text-[#12304A]'>{t('Manager & responsables de zone')}</h3>
                <p className='mt-0.5 text-xs text-slate-500'>
                  {t('Renvoyez les identifiants par e-mail ou gérez les comptes existants.')}
                </p>
              </div>
            </div>
            <span className='hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-[#12304A] sm:inline-block'>
              {users.length}
            </span>
          </div>

          <div className='max-h-[380px] flex-1 divide-y divide-slate-100 overflow-y-auto'>
            {users.length > 0 ? (
              users.map((user) => (
                <div
                  key={user.id}
                  className='flex flex-col gap-3 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-6'
                >
                  <div className='flex min-w-0 items-start gap-3'>
                    <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-[#0D9488]/10 text-sm font-extrabold text-[#0D9488]'>
                      {String(user.name || 'U')
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div className='min-w-0'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <span className='truncate text-sm font-bold text-[#12304A]'>{user.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            user.role === 'ZONE_MANAGER'
                              ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70'
                              : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                          }`}
                        >
                          {user.role === 'ZONE_MANAGER' ? t('Zone Manager') : t('Manager')}
                        </span>
                      </div>
                      <p className='truncate text-xs text-slate-500'>{user.email}</p>
                      <div className='mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600'>
                        <MapPin className='size-3 shrink-0 text-slate-400' />
                        {user.role === 'MANAGER' ? (
                          <span>{t('Toutes les zones')}</span>
                        ) : (
                          <span>
                            {user.zones
                              ?.map((zone: any) => `${zone.country}${zone.city ? ` — ${zone.city}` : ''}`)
                              .join(', ') || '—'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className='flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch'>
                    <button
                      type='button'
                      onClick={() => resendCredentials(user.id)}
                      disabled={resendingId !== null || deletingId !== null}
                      aria-label={`${t('Renvoyer les accès à')} ${user.email}`}
                      className='inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#0D9488]/40 bg-white px-3 py-2 text-[11px] font-bold text-[#0D9488] transition-colors hover:bg-[#f0fdfa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] disabled:cursor-wait disabled:opacity-60'
                    >
                      {resendingId === user.id ? (
                        <Loader2 aria-hidden='true' className='size-3.5 animate-spin' />
                      ) : (
                        <Send aria-hidden='true' className='size-3.5' />
                      )}
                      <span>{resendingId === user.id ? t('Envoi en cours...') : t('Renvoyer les accès')}</span>
                    </button>
                    <button
                      type='button'
                      onClick={() => setUserToDelete(user)}
                      disabled={resendingId !== null || deletingId !== null}
                      className='inline-flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60'
                    >
                      <Trash2 className='size-3.5' />
                      <span>{deletingId === user.id ? t('Suppression...') : t('Supprimer')}</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className='p-10 text-center text-xs text-slate-500'>
                {t('Aucun manager ou responsable de zone enregistré.')}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Logs Section */}
      <div className='grid grid-cols-1 gap-6 xl:grid-cols-2'>
        {/* Tentatives de connexion */}
        <div className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md'>
          <div className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6'>
            <div className='flex items-center gap-3'>
              <span className='flex size-9 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]'>
                <Key className='size-4' />
              </span>
              <div>
                <h3 className='text-base font-bold text-[#12304A]'>{t('Journal des Connexions')}</h3>
                <div className='flex items-center gap-1.5 text-[11px] font-medium text-slate-500'>
                  <span className='size-1.5 animate-pulse rounded-full bg-emerald-500' />
                  <span>{t('Temps réel')}</span>
                </div>
              </div>
            </div>
            <ExportDropdown
              data={attempts}
              columns={attemptsColumns}
              filename='journal_des_connexions'
              title={t('Journal des Connexions')}
              label={t('Télécharger')}
            />
          </div>

          <div className='max-h-[420px] overflow-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 font-bold tracking-wide text-slate-600 uppercase backdrop-blur-sm'>
                <tr>
                  <th className='px-4 py-3'>{t('Date / Heure')}</th>
                  <th className='px-4 py-3'>{t('Email')}</th>
                  <th className='px-4 py-3'>{t('Statut')}</th>
                  <th className='px-4 py-3'>{t('Détail')}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {attempts.map((item, idx) => (
                  <tr key={idx} className='transition-colors hover:bg-slate-50/80'>
                    <td className='px-4 py-3 whitespace-nowrap text-slate-500 tabular-nums'>
                      {new Date(item.attempted_at).toLocaleString(formattingLocale)}
                    </td>
                    <td className='px-4 py-3 font-semibold text-[#12304A]'>{item.email}</td>
                    <td className='px-4 py-3'>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          item.is_successful
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70'
                            : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70'
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            item.is_successful ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {item.is_successful ? t('Succès') : t('Échec')}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-slate-600'>{item.failure_reason || t('Authentifié')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className='overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md'>
          <div className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6'>
            <div className='flex items-center gap-3'>
              <span className='flex size-9 items-center justify-center rounded-xl bg-amber-50 text-[#F59E0B]'>
                <History className='size-4' />
              </span>
              <div>
                <h3 className='text-base font-bold text-[#12304A]'>{t('Audit Logs & Événements')}</h3>
                <p className='text-[11px] font-medium text-slate-500'>{t('Traçabilité')}</p>
              </div>
            </div>
            <ExportDropdown
              data={audits}
              columns={auditsColumns}
              filename='audit_logs_evenements'
              title={t('Audit Logs & Événements')}
              label={t('Télécharger')}
            />
          </div>

          <div className='max-h-[420px] overflow-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='sticky top-0 z-10 border-b border-slate-200 bg-slate-50/95 font-bold tracking-wide text-slate-600 uppercase backdrop-blur-sm'>
                <tr>
                  <th className='px-4 py-3'>{t('Date')}</th>
                  <th className='px-4 py-3'>{t('Admin')}</th>
                  <th className='px-4 py-3'>{t('Action')}</th>
                  <th className='px-4 py-3'>{t('Entité')}</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {audits.map((a, idx) => (
                  <tr key={idx} className='transition-colors hover:bg-slate-50/80'>
                    <td className='px-4 py-3 whitespace-nowrap text-slate-500 tabular-nums'>
                      {new Date(a.created_at).toLocaleString(formattingLocale)}
                    </td>
                    <td className='px-4 py-3 font-bold text-[#12304A]'>{a.admin_name || t('Système')}</td>
                    <td className='px-4 py-3'>
                      <span className='rounded-md bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 ring-1 ring-blue-200/60'>
                        {a.action}
                      </span>
                    </td>
                    <td className='px-4 py-3 font-medium text-slate-600'>{a.entity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      {userToDelete && (
        <div
          role='dialog'
          aria-modal='true'
          aria-labelledby='delete-user-dialog-title'
          className='fixed inset-0 z-50 flex items-center justify-center bg-[#0A1929]/65 p-4 backdrop-blur-sm animate-in fade-in duration-200'
          onClick={() => {
            if (!deletingId) setUserToDelete(null)
          }}
        >
          <div
            className='relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl animate-in zoom-in-95 duration-200'
            onClick={(event) => event.stopPropagation()}
          >
            {/* Barre supérieure danger */}
            <div className='h-1.5 w-full bg-gradient-to-r from-rose-500 via-rose-600 to-amber-500' />

            <button
              type='button'
              onClick={() => !deletingId && setUserToDelete(null)}
              disabled={deletingId !== null}
              aria-label={t('Fermer')}
              className='absolute top-4 right-4 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40 cursor-pointer'
            >
              <X className='size-4' />
            </button>

            <div className='p-6 sm:p-7'>
              <div className='flex items-start gap-4'>
                <div className='flex size-12 shrink-0 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 shadow-xs'>
                  <AlertTriangle className='size-6' />
                </div>
                <div className='min-w-0 flex-1 pr-5'>
                  <h3 id='delete-user-dialog-title' className='text-lg font-extrabold text-[#12304A]'>
                    {t('Confirmer la suppression')}
                  </h3>
                  <p className='mt-1 text-xs leading-5 text-slate-500'>
                    {t('Cette action est irréversible. Le compte et ses accès seront immédiatement révoqués.')}
                  </p>
                </div>
              </div>

              {/* Carte récapitulative de l'utilisateur */}
              <div className='mt-5 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5'>
                <div className='flex size-10 shrink-0 items-center justify-center rounded-full bg-[#12304A] text-sm font-extrabold text-white'>
                  {String(userToDelete.name || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center gap-2'>
                    <span className='truncate text-sm font-bold text-[#12304A]'>{userToDelete.name}</span>
                    <span className='rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800'>
                      {userToDelete.role === 'ZONE_MANAGER' ? t('Zone Manager') : t('Manager')}
                    </span>
                  </div>
                  <p className='truncate font-mono text-xs text-slate-500'>{userToDelete.email}</p>
                </div>
              </div>

              <div className='mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end'>
                <button
                  type='button'
                  onClick={() => setUserToDelete(null)}
                  disabled={deletingId !== null}
                  className='inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50'
                >
                  {t('Annuler')}
                </button>
                <button
                  type='button'
                  onClick={() => void deleteUser(userToDelete)}
                  disabled={deletingId !== null}
                  className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-rose-600/20 transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70'
                >
                  {deletingId === userToDelete.id ? (
                    <>
                      <Loader2 className='size-3.5 animate-spin' />
                      <span>{t('Suppression...')}</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className='size-3.5' />
                      <span>{t('Supprimer définitivement')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
