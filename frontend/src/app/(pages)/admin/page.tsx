'use client'

import { useState, useEffect } from 'react'

import { Key, History, UserPlus, Trash2 } from 'lucide-react'

import { apiFetch } from '@/lib/api'

export default function AdminPage() {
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

  const resendCredentials = async (userId: number) => {
    setResendingId(userId)
    setMessage('')
    setMessageIsError(false)

    try {
      const res = await apiFetch(`/admin/users/${userId}/resend-credentials`, { method: 'POST' })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setMessage(data.message || `Le renvoi a échoué (HTTP ${res.status}).`)
        setMessageIsError(true)

        return
      }

      setMessage(data.message || 'Les accès ont été envoyés par email.')
    } catch (error) {
      console.error('Erreur réseau lors du renvoi des accès:', error)
      setMessage('Impossible de contacter le serveur. Vérifiez que le backend est démarré.')
      setMessageIsError(true)
    } finally {
      setResendingId(null)
    }
  }

  const deleteUser = async (user: any) => {
    if (!window.confirm(`Supprimer définitivement le compte de ${user.name} (${user.email}) ?`)) return

    setDeletingId(user.id)
    setMessage('')
    setMessageIsError(false)

    try {
      const res = await apiFetch(`/admin/users/${user.id}`, { method: 'DELETE' })
      const data = await res.json()

      if (!res.ok || !data.success) {
        setMessage(data.message || `La suppression a échoué (HTTP ${res.status}).`)
        setMessageIsError(true)

        return
      }

      setUsers((current) => current.filter((item) => item.id !== user.id))
      setMessage(data.message || 'Utilisateur supprimé.')
    } catch (error) {
      console.error('Erreur réseau lors de la suppression:', error)
      setMessage('Impossible de contacter le serveur. Vérifiez que le backend est démarré.')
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
        setMessage(data.message || 'Impossible de créer l’utilisateur.')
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
      setMessage('Impossible de contacter le serveur. Vérifiez que le backend est démarré.')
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

      {message && (
        <p
          role='status'
          className={`rounded-lg border px-4 py-3 text-sm font-semibold ${
            messageIsError
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          {message}
        </p>
      )}

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
        <form onSubmit={createUser} className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <div className='mb-5 flex items-center gap-2'>
            <UserPlus className='size-5 text-[#0D9488]' />
            <h3 className='text-base font-bold text-[#12304A]'>Créer un utilisateur</h3>
          </div>
          <div className='grid gap-4 sm:grid-cols-2'>
            <label className='text-xs font-bold text-slate-700'>
              Nom complet
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                className='mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'
              />
            </label>
            <label className='text-xs font-bold text-slate-700'>
              Email
              <input
                type='email'
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className='mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'
              />
            </label>
            <label className='text-xs font-bold text-slate-700 sm:col-span-2'>
              Rôle
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as 'MANAGER' | 'ZONE_MANAGER')}
                className='mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm'
              >
                <option value='MANAGER'>Manager — accès à toutes les données</option>
                <option value='ZONE_MANAGER'>Responsable de zone — accès limité</option>
              </select>
            </label>
            {role === 'ZONE_MANAGER' && (
              <fieldset className='sm:col-span-2'>
                <legend className='mb-2 text-xs font-bold text-slate-700'>Zones accessibles</legend>
                <div className='grid max-h-36 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-3'>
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
            className='mt-5 rounded-lg bg-[#0D9488] px-4 py-2 text-xs font-bold text-white disabled:opacity-60'
          >
            {creating ? 'Création...' : 'Créer et envoyer les accès'}
          </button>
        </form>

        <div className='rounded-xl border border-slate-200 bg-white p-6 shadow-sm'>
          <h3 className='mb-4 text-base font-bold text-[#12304A]'>Manager & responsables de zone</h3>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-xs'>
              <thead className='border-b border-slate-200 bg-slate-50'>
                <tr>
                  <th className='p-2.5'>Utilisateur</th>
                  <th className='p-2.5'>Rôle</th>
                  <th className='p-2.5'>Zones</th>
                  <th className='p-2.5'>Actions</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-100'>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className='p-2.5'>
                      <span className='block font-bold text-[#12304A]'>{user.name}</span>
                      <span className='text-slate-500'>{user.email}</span>
                    </td>
                    <td className='p-2.5'>{user.role === 'ZONE_MANAGER' ? 'Zone Manager' : 'Manager'}</td>
                    <td className='p-2.5'>
                      {user.role === 'MANAGER'
                        ? 'Toutes les zones'
                        : user.zones?.map((zone: any) => `${zone.country}${zone.city ? ` — ${zone.city}` : ''}`).join(', ')}
                    </td>
                    <td className='p-2.5'>
                      <div className='flex min-w-36 flex-col gap-2'>
                        <button
                          type='button'
                          onClick={() => resendCredentials(user.id)}
                          disabled={resendingId !== null || deletingId !== null}
                          className='rounded-lg border border-[#0D9488] px-2.5 py-1.5 text-[11px] font-bold text-[#0D9488] disabled:opacity-60'
                        >
                          {resendingId === user.id ? 'Envoi...' : 'Renvoyer les accès'}
                        </button>
                        <button
                          type='button'
                          onClick={() => deleteUser(user)}
                          disabled={resendingId !== null || deletingId !== null}
                          className='inline-flex items-center justify-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60'
                        >
                          <Trash2 className='size-3.5' />
                          {deletingId === user.id ? 'Suppression...' : 'Supprimer'}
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
