'use client'

import { useState, useEffect, useMemo } from 'react'

import Image from 'next/image'

import {
  User,
  Shield,
  Key,
  Smartphone,
  Lock,
  Clock,
  Laptop,
  CheckCircle2,
  AlertCircle,
  Save,
  LogOut,
  History,
  Settings,
  Calendar,
  ShieldCheck,
  Loader2,
  Camera,
  Trash2,
  Undo2,
  BadgeCheck
} from 'lucide-react'

import { apiFetch } from '@/lib/api'
import { useAdmin } from '@/contexts/AdminContext'
import AvatarCropModal from '@/components/shared/AvatarCropModal'

export default function ProfilePage() {
  const { refreshAdmin } = useAdmin()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'general' | 'security' | 'sessions' | 'history' | 'preferences'>('general')

  // Modal d'édition avancée de photo
  const [isCropModalOpen, setIsCropModalOpen] = useState(false)
  const [selectedCropImage, setSelectedCropImage] = useState<string | undefined>(undefined)

  // États Formulaire Profil
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Données initiales pour comparaison (détection de modifications)
  const [initialState, setInitialState] = useState<{
    firstName: string
    lastName: string
    phone: string
    avatarUrl: string
  }>({
    firstName: '',
    lastName: '',
    phone: '',
    avatarUrl: ''
  })

  // États Mot de passe
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // États Préférences
  const [language, setLanguage] = useState('fr')
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY')
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [securityAlerts, setSecurityAlerts] = useState(true)

  // États Sessions
  const [revokingSessions, setRevokingSessions] = useState(false)

  const loadProfile = async () => {
    try {
      const res = await apiFetch('/admin/profile')
      const json = await res.json()

      if (json.success) {
        setData(json)
        const fName = json.admin.firstName || ''
        const lName = json.admin.lastName || ''
        const ph = json.admin.phone || ''
        const av = json.admin.avatarUrl || ''

        setFirstName(fName)
        setLastName(lName)
        setPhone(ph)
        setAvatarUrl(av)

        setInitialState({
          firstName: fName,
          lastName: lName,
          phone: ph,
          avatarUrl: av
        })

        setLanguage(json.admin.preferences?.language || 'fr')
        setDateFormat(json.admin.preferences?.dateFormat || 'DD/MM/YYYY')
        setEmailNotifications(json.admin.preferences?.emailNotifications ?? true)
        setSecurityAlerts(json.admin.preferences?.securityAlerts ?? true)
      }

      setLoading(false)
    } catch (err) {
      console.error(err)
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  // Détection si des modifications non sauvegardées existent
  const isProfileChanged = useMemo(() => {
    return (
      firstName.trim() !== initialState.firstName.trim() ||
      lastName.trim() !== initialState.lastName.trim() ||
      phone.trim() !== initialState.phone.trim() ||
      avatarUrl !== initialState.avatarUrl
    )
  }, [firstName, lastName, phone, avatarUrl, initialState])

  // Annuler les modifications
  const handleCancelChanges = () => {
    setFirstName(initialState.firstName)
    setLastName(initialState.lastName)
    setPhone(initialState.phone)
    setAvatarUrl(initialState.avatarUrl)
    setProfileMsg(null)
  }

  // Sauvegarde avancée de l'image recadrée depuis le modal
  const handleSaveCroppedImage = async (blob: Blob) => {
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()

        reader.onerror = () => reject(reader.error || new Error('Lecture de l image impossible.'))

        reader.onload = () => {
          if (typeof reader.result !== 'string') {
            reject(new Error('Format d image invalide.'))

            return
          }

          resolve(reader.result.slice(reader.result.indexOf(',') + 1))
        }

        reader.readAsDataURL(blob)
      })

      const res = await apiFetch('/admin/profile/upload-avatar', {
        method: 'POST',
        body: JSON.stringify({ mimeType: blob.type || 'image/jpeg', data })
      })

      const json = await res.json()

      if (json.success) {
        setAvatarUrl(json.avatarUrl)
        setProfileMsg({
          type: 'success',
          text: 'Photo de profil ajustée et enregistrée avec succès.'
        })
        await loadProfile()
        await refreshAdmin()
      } else {
        setProfileMsg({
          type: 'error',
          text: json.message || 'Erreur lors du traitement de la photo.'
        })
      }
    } catch {
      setProfileMsg({ type: 'error', text: 'Erreur réseau lors de l envoi.' })
    }
  }

  // Supprimer la photo de profil (retour aux initiales HA)
  const handleDeleteAvatar = async () => {
    if (!confirm('Voulez-vous vraiment supprimer votre photo de profil ?')) return
    setAvatarUrl('')

    try {
      const res = await apiFetch('/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          phone,
          avatarUrl: '',
          preferences: { language, dateFormat, emailNotifications, securityAlerts }
        })
      })

      const json = await res.json()

      if (json.success) {
        setProfileMsg({ type: 'success', text: 'Photo de profil supprimée. Initiales rétablies.' })
        await loadProfile()
        await refreshAdmin()
      }
    } catch {
      setProfileMsg({ type: 'error', text: 'Erreur lors de la suppression.' })
    }
  }

  // 1. Sauvegarde Informations Profil
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isProfileChanged || savingProfile) return

    setSavingProfile(true)
    setProfileMsg(null)

    try {
      const res = await apiFetch('/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          avatarUrl,
          preferences: {
            language,
            dateFormat,
            emailNotifications,
            securityAlerts
          }
        })
      })

      const json = await res.json()

      if (json.success) {
        setProfileMsg({ type: 'success', text: 'Profil mis à jour avec succès.' })
        await loadProfile()
        await refreshAdmin()
      } else {
        setProfileMsg({ type: 'error', text: json.message || 'Erreur lors de la sauvegarde.' })
      }
    } catch {
      setProfileMsg({ type: 'error', text: 'Erreur réseau.' })
    } finally {
      setSavingProfile(false)
    }
  }

  // 2. Modification Mot de passe
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordMsg(null)

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Les deux nouveaux mots de passe ne correspondent pas.' })

      return
    }

    if (newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'Le mot de passe doit comporter au moins 8 caractères.' })

      return
    }

    setSavingPassword(true)

    try {
      const res = await apiFetch('/admin/profile/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      })

      const json = await res.json()

      if (json.success) {
        setPasswordMsg({ type: 'success', text: 'Mot de passe modifié avec succès.' })
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        loadProfile()
      } else {
        setPasswordMsg({ type: 'error', text: json.message || 'Erreur de modification.' })
      }
    } catch {
      setPasswordMsg({ type: 'error', text: 'Erreur réseau.' })
    } finally {
      setSavingPassword(false)
    }
  }

  // 3. Révocation des autres sessions
  const handleRevokeOtherSessions = async () => {
    if (!confirm('Voulez-vous vraiment déconnecter toutes les autres sessions actives ?')) return
    setRevokingSessions(true)

    try {
      const res = await apiFetch('/admin/profile/revoke-sessions', { method: 'POST' })
      const json = await res.json()

      if (json.success) {
        alert(json.message)
        loadProfile()
      } else {
        alert(json.message || 'Erreur')
      }
    } catch {
      alert('Erreur réseau.')
    } finally {
      setRevokingSessions(false)
    }
  }

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <div className='flex flex-col items-center gap-3'>
          <Loader2 className='size-10 animate-spin text-[#0D9488]' />
          <p className='text-sm font-semibold text-[#12304A]'>Chargement du profil sécurisé...</p>
        </div>
      </div>
    )
  }

  const admin = data?.admin
  const sessions = data?.sessions || []
  const loginHistory = data?.loginHistory || []
  const auditHistory = data?.auditHistory || []
  const fullName = `${admin?.firstName || ''} ${admin?.lastName || admin?.name}`.trim()
  const initials = (admin?.firstName?.[0] || 'H') + (admin?.lastName?.[0] || 'A')

  return (
    <div className='space-y-6 pb-16'>
      {/* Modal d'édition interactive d'avatar */}
      <AvatarCropModal
        isOpen={isCropModalOpen}
        onClose={() => setIsCropModalOpen(false)}
        onSave={handleSaveCroppedImage}
        initialImageUrl={selectedCropImage || avatarUrl}
      />

      {/* HEADER PAGE */}
      <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl md:text-3xl font-extrabold tracking-tight text-[#12304A]'>
            Profil Administrateur & Sécurité
          </h1>
          <p className='text-sm text-slate-500'>
            Pilotage des identités, authentification 2FA, sessions et conformité d'accès.
          </p>
        </div>
        <div className='flex items-center gap-2.5'>
          <span className='inline-flex items-center gap-1.5 rounded-full bg-[#0D9488]/10 border border-[#0D9488]/30 px-3.5 py-1 text-xs font-bold text-[#0D9488] shadow-sm'>
            <ShieldCheck className='size-3.5' />
            <span>2FA OTP Gmail Actif</span>
          </span>
          <span className='rounded-full bg-[#12304A] px-3.5 py-1 text-xs font-bold text-white shadow-sm'>
            {admin?.role || 'SUPER_ADMIN'}
          </span>
        </div>
      </div>

      {/* BANNER PROFIL RAPIDE (DESIGN REFAIT SANS ESPACES VIDES) */}
      <div className='relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm'>
        <div className='flex flex-col sm:flex-row items-center sm:items-start gap-6'>
          {/* Avatar avec cercle élégant & bouton d'édition */}
          <div className='relative shrink-0 group'>
            {avatarUrl ? (
              <div className='relative size-28 overflow-hidden rounded-full border-4 border-white shadow-xl ring-2 ring-[#0D9488]'>
                <Image
                  src={avatarUrl}
                  alt={fullName}
                  width={112}
                  height={112}
                  className='size-full object-cover'
                  unoptimized
                  priority
                />
              </div>
            ) : (
              <div className='flex size-28 items-center justify-center rounded-full bg-gradient-to-br from-[#12304A] to-[#0D9488] text-4xl font-black text-white shadow-xl ring-2 ring-[#0D9488]/40'>
                {initials.toUpperCase()}
              </div>
            )}

            {/* Bouton pour ouvrir l'éditeur de recadrage interactif */}
            <button
              type='button'
              onClick={() => {
                setSelectedCropImage(avatarUrl)
                setIsCropModalOpen(true)
              }}
              className='absolute bottom-0 right-0 flex size-9 items-center justify-center rounded-full bg-[#0D9488] text-white shadow-lg hover:bg-[#0B7A70] hover:scale-110 active:scale-95 transition-all cursor-pointer ring-3 ring-white'
              title='Recadrer, zoomer ou changer la photo'
            >
              <Camera className='size-4' />
            </button>
          </div>

          {/* Informations détaillées */}
          <div className='flex-1 text-center sm:text-left space-y-2'>
            <div className='flex flex-wrap items-center justify-center sm:justify-start gap-3'>
              <h2 className='text-2xl md:text-3xl font-black text-[#12304A] tracking-tight'>
                {fullName}
              </h2>
              <span className='rounded-md bg-[#12304A]/10 px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#12304A]'>
                ID #{admin?.id}
              </span>
              <span className='inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800'>
                <BadgeCheck className='size-3.5' /> Compte Actif
              </span>
            </div>

            <p className='text-sm font-semibold text-slate-500 font-mono'>{admin?.email}</p>

            <div className='flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-slate-500'>
              <span className='flex items-center gap-1.5'>
                <Calendar className='size-4 text-[#0D9488]' />
                <span>Membre depuis le <strong>{new Date(admin?.createdAt).toLocaleDateString('fr-FR')}</strong></span>
              </span>
              <span>•</span>
              <span className='flex items-center gap-1.5'>
                <Clock className='size-4 text-[#F59E0B]' />
                <span>Mot de passe mis à jour le <strong>{new Date(admin?.passwordChangedAt).toLocaleDateString('fr-FR')}</strong></span>
              </span>
            </div>
          </div>

          {/* Boutons d'action rapide sur la photo */}
          <div className='flex sm:flex-col items-center gap-2'>
            <button
              type='button'
              onClick={() => setIsCropModalOpen(true)}
              className='inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#12304A] hover:bg-slate-100 transition-colors cursor-pointer shadow-xs'
            >
              <Camera className='size-3.5 text-[#0D9488]' />
              <span>Ajuster la photo</span>
            </button>
            {avatarUrl && (
              <button
                type='button'
                onClick={handleDeleteAvatar}
                className='inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-800 hover:underline transition-colors cursor-pointer px-2 py-1'
              >
                <Trash2 className='size-3' />
                <span>Supprimer la photo</span>
              </button>
            )}
          </div>
        </div>

        {/* ONGLETS NAVIGATION SAAS PROFESSIONNELLE */}
        <div className='mt-8 flex flex-wrap border-b border-slate-200 gap-2 sm:gap-4'>
          {[
            { id: 'general', label: 'Informations Générales', icon: User },
            { id: 'security', label: 'Sécurité & 2FA', icon: Shield },
            { id: 'sessions', label: `Sessions Actives (${sessions.length})`, icon: Laptop },
            { id: 'history', label: 'Historique & Journaux', icon: History },
            { id: 'preferences', label: 'Préférences & Affichage', icon: Settings }
          ].map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 border-b-2 px-3.5 py-3 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'border-[#0D9488] text-[#0D9488]'
                    : 'border-transparent text-slate-500 hover:text-[#12304A] hover:border-slate-300'
                }`}
              >
                <Icon className='size-4' />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* CONTENU DE L'ONGLET 1: INFORMATIONS GÉNÉRALES */}
      {activeTab === 'general' && (
        <div className='max-w-4xl mx-auto animate-in fade-in duration-300'>
          <div className='rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm'>
            <div className='flex items-center justify-between mb-6 pb-4 border-b border-slate-100'>
              <div>
                <h3 className='text-xl font-bold text-[#12304A]'>Modifier les coordonnées</h3>
                <p className='text-xs text-slate-500 mt-0.5'>
                  Mettez à jour vos informations personnelles visibles dans l'interface de gestion.
                </p>
              </div>
              {isProfileChanged && (
                <span className='rounded-full bg-amber-100 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800 animate-pulse'>
                  ● Modifications non enregistrées
                </span>
              )}
            </div>

            {profileMsg && (
              <div
                className={`mb-6 flex items-center gap-3 rounded-xl border p-4 text-sm font-medium ${
                  profileMsg.type === 'success'
                    ? 'border-emerald-500/20 bg-emerald-50 text-emerald-800'
                    : 'border-rose-500/20 bg-rose-50 text-rose-800'
                }`}
              >
                {profileMsg.type === 'success' ? (
                  <CheckCircle2 className='size-5 shrink-0 text-emerald-600' />
                ) : (
                  <AlertCircle className='size-5 shrink-0 text-rose-600' />
                )}
                <span>{profileMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className='space-y-6'>
              <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                <div>
                  <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5'>
                    Prénom
                  </label>
                  <input
                    type='text'
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    placeholder='Ex: Hazem'
                    className='w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0D9488]/10 transition-all'
                  />
                </div>

                <div>
                  <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5'>
                    Nom de Famille
                  </label>
                  <input
                    type='text'
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    placeholder='Ex: KHALED'
                    className='w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0D9488]/10 transition-all'
                  />
                </div>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                <div>
                  <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5'>
                    Adresse Email (Vérifiée pour OTP)
                  </label>
                  <input
                    type='email'
                    value={admin?.email}
                    disabled
                    className='w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-medium text-slate-500 cursor-not-allowed'
                  />
                  <span className='mt-1.5 inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold'>
                    <BadgeCheck className='size-3.5' /> Validé par 2FA Gmail
                  </span>
                </div>

                <div>
                  <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5'>
                    Téléphone Professionnel
                  </label>
                  <input
                    type='text'
                    placeholder='+216 52 416 031'
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className='w-full rounded-xl border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0D9488]/10 transition-all font-mono'
                  />
                  <span className='mt-1.5 block text-[11px] text-slate-400'>
                    Numéro de contact professionnel pour les alertes de gestion
                  </span>
                </div>
              </div>

              {/* Photo de profil avec aperçu interactif */}
              <div className='rounded-2xl border border-slate-200/80 bg-slate-50/60 p-5 space-y-3'>
                <div className='flex items-center justify-between'>
                  <div>
                    <label className='block text-xs font-bold uppercase tracking-wider text-slate-700'>
                      Éditeur de Photo de Profil
                    </label>
                    <p className='text-xs text-slate-500 mt-0.5'>
                      Zoomer, dézoomer (jusqu'à 15%), centrer le visage et déplacer pour ajuster votre avatar.
                    </p>
                  </div>
                </div>
                <div className='flex flex-wrap items-center gap-4 pt-1'>
                  <button
                    type='button'
                    onClick={() => setIsCropModalOpen(true)}
                    className='inline-flex items-center gap-2 rounded-xl bg-[#12304A] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#0B1E2E] transition-all cursor-pointer'
                  >
                    <Camera className='size-4 text-[#0D9488]' />
                    <span>Ouvrir l'éditeur (Zoom, Déplacement & Recadrage)</span>
                  </button>

                  {avatarUrl && (
                    <button
                      type='button'
                      onClick={handleDeleteAvatar}
                      className='text-xs font-semibold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer'
                    >
                      Supprimer la photo actuelle
                    </button>
                  )}
                </div>
              </div>

              {/* Barre d'action avec Annuler et Enregistrer activé seulement si changement */}
              <div className='pt-5 border-t border-slate-100 flex items-center justify-end gap-3'>
                <button
                  type='button'
                  onClick={handleCancelChanges}
                  disabled={!isProfileChanged || savingProfile}
                  className='inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
                >
                  <Undo2 className='size-3.5' />
                  <span>Annuler</span>
                </button>

                <button
                  type='submit'
                  disabled={!isProfileChanged || savingProfile}
                  className='inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-[#0D9488]/20 hover:bg-[#0B7A70] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-95'
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className='size-4 animate-spin' />
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <>
                      <Save className='size-4' />
                      <span>Enregistrer les modifications</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONTENU DE L'ONGLET 2: SÉCURITÉ & 2FA */}
      {activeTab === 'security' && (
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-300'>
          {/* ÉTAT 2FA GMAIL */}
          <div className='rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <div className='flex size-12 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]'>
                  <Smartphone className='size-6' />
                </div>
                <div>
                  <h3 className='text-base font-bold text-[#12304A]'>Double Authentification (2FA)</h3>
                  <p className='text-xs text-slate-500'>Vérification par code OTP envoyé par mail</p>
                </div>
              </div>
              <span className='rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800'>
                ACTIF (Obligatoire)
              </span>
            </div>

            <div className='rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs text-slate-600 leading-relaxed'>
              <div className='flex items-center justify-between font-semibold text-[#12304A]'>
                <span>Méthode de vérification :</span>
                <span className='font-mono text-[#0D9488]'>Gmail SMTP Sécurisé</span>
              </div>
              <div className='flex items-center justify-between font-semibold text-[#12304A]'>
                <span>Adresse de réception :</span>
                <span className='font-mono'>{admin?.email}</span>
              </div>
              <div className='flex items-center justify-between font-semibold text-[#12304A]'>
                <span>Durée de validité du code :</span>
                <span className='font-bold text-[#F59E0B]'>1 minute 30 secondes (90s)</span>
              </div>
              <div className='flex items-center justify-between font-semibold text-[#12304A]'>
                <span>Chiffrement des codes :</span>
                <span className='font-mono'>Bcrypt Salt 10</span>
              </div>
            </div>

            <div className='rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-xs text-amber-900'>
              <AlertCircle className='size-5 text-amber-600 shrink-0 mt-0.5' />
              <div>
                <p className='font-bold'>Politique de sécurité stricte</p>
                <p className='text-[11px] mt-0.5 text-amber-800'>
                  La double authentification est obligatoire pour tous les administrateurs d'Atlas Retail 360 afin de protéger les données confidentielles de la chaîne retail.
                </p>
              </div>
            </div>
          </div>

          {/* MODIFIER LE MOT DE PASSE */}
          <div className='rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'>
            <div className='flex items-center gap-3 mb-4'>
              <div className='flex size-12 items-center justify-center rounded-xl bg-[#12304A]/10 text-[#12304A]'>
                <Lock className='size-6' />
              </div>
              <div>
                <h3 className='text-base font-bold text-[#12304A]'>Modifier le Mot de Passe</h3>
                <p className='text-xs text-slate-500'>Chiffrement sécurisé Bcrypt Salt 12</p>
              </div>
            </div>

            {passwordMsg && (
              <div
                className={`mb-4 flex items-center gap-3 rounded-xl border p-3.5 text-xs font-semibold ${
                  passwordMsg.type === 'success'
                    ? 'border-emerald-500/20 bg-emerald-50 text-emerald-800'
                    : 'border-rose-500/20 bg-rose-50 text-rose-800'
                }`}
              >
                {passwordMsg.type === 'success' ? (
                  <CheckCircle2 className='size-4 shrink-0 text-emerald-600' />
                ) : (
                  <AlertCircle className='size-4 shrink-0 text-rose-600' />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className='space-y-3.5'>
              <div>
                <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1'>
                  Mot de passe actuel
                </label>
                <input
                  type='password'
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className='w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0D9488] focus:bg-white focus:outline-none'
                />
              </div>

              <div>
                <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1'>
                  Nouveau mot de passe (min 8 caractères)
                </label>
                <input
                  type='password'
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className='w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0D9488] focus:bg-white focus:outline-none'
                />
              </div>

              <div>
                <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1'>
                  Confirmer le nouveau mot de passe
                </label>
                <input
                  type='password'
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className='w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 focus:border-[#0D9488] focus:bg-white focus:outline-none'
                />
              </div>

              <div className='pt-2 flex justify-end'>
                <button
                  type='submit'
                  disabled={savingPassword}
                  className='inline-flex items-center gap-2 rounded-xl bg-[#12304A] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#0B1E2E] transition-all disabled:opacity-50 cursor-pointer'
                >
                  {savingPassword ? (
                    <>
                      <Loader2 className='size-3.5 animate-spin' />
                      <span>Mise à jour...</span>
                    </>
                  ) : (
                    <>
                      <Key className='size-3.5' />
                      <span>Mettre à jour le mot de passe</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONTENU DE L'ONGLET 3: SESSIONS ACTIVES */}
      {activeTab === 'sessions' && (
        <div className='space-y-6 animate-in fade-in duration-300'>
          <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
            <div>
              <h3 className='text-lg font-bold text-[#12304A]'>Sessions et Appareils Connectés</h3>
              <p className='text-xs text-slate-500'>
                Gérez les appareils autorisés et révoquez les sessions suspectes ou anciennes.
              </p>
            </div>
            {sessions.length > 1 && (
              <button
                onClick={handleRevokeOtherSessions}
                disabled={revokingSessions}
                className='inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer'
              >
                <LogOut className='size-4' />
                <span>Déconnecter toutes les autres sessions</span>
              </button>
            )}
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            {sessions.map((session: any) => (
              <div
                key={session.id}
                className={`relative rounded-2xl border p-5 shadow-sm transition-all ${
                  session.isCurrent
                    ? 'border-[#0D9488] bg-white ring-2 ring-[#0D9488]/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className='flex items-start justify-between'>
                  <div className='flex items-center gap-3'>
                    <div
                      className={`flex size-11 items-center justify-center rounded-xl ${
                        session.isCurrent ? 'bg-[#0D9488]/10 text-[#0D9488]' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Laptop className='size-5' />
                    </div>
                    <div>
                      <h4 className='text-sm font-bold text-[#12304A]'>
                        {session.browser} • {session.os}
                      </h4>
                      <p className='text-xs text-slate-500 font-mono'>
                        {session.ipAddress} ({session.location})
                      </p>
                    </div>
                  </div>
                  {session.isCurrent && (
                    <span className='rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800'>
                      Session Actuelle
                    </span>
                  )}
                </div>

                <div className='mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500'>
                  <span>Connecté : {new Date(session.createdAt).toLocaleDateString('fr-FR')}</span>
                  <span>Activité : {new Date(session.lastActivity).toLocaleTimeString('fr-FR')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTENU DE L'ONGLET 4: HISTORIQUE RÉEL DES CONNEXIONS & AUDIT */}
      {activeTab === 'history' && (
        <div className='space-y-6 animate-in fade-in duration-300'>
          {/* DERNIÈRES CONNEXIONS RÉELLES */}
          <div className='rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'>
            <h3 className='text-base font-bold text-[#12304A] mb-1'>
              Journal Réel des Tentatives de Connexion (Login Attempts)
            </h3>
            <p className='text-xs text-slate-500 mb-4'>
              Traçabilité issue de la table PostgreSQL <code className='font-mono'>login_attempts</code>.
            </p>

            <div className='overflow-x-auto'>
              <table className='w-full text-left text-xs'>
                <thead className='border-b border-slate-200 bg-slate-50 uppercase text-slate-500 font-bold tracking-wider'>
                  <tr>
                    <th className='py-3 px-4'>Date & Heure</th>
                    <th className='py-3 px-4'>Adresse IP</th>
                    <th className='py-3 px-4'>Navigateur / Système</th>
                    <th className='py-3 px-4'>Statut</th>
                    <th className='py-3 px-4'>Détail / Motif</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100 font-medium'>
                  {loginHistory.map((log: any) => (
                    <tr key={log.id} className='hover:bg-slate-50/80 transition-colors'>
                      <td className='py-3 px-4 text-slate-700'>
                        {new Date(log.date).toLocaleString('fr-FR')}
                      </td>
                      <td className='py-3 px-4 font-mono text-slate-600'>{log.ip}</td>
                      <td className='py-3 px-4 text-slate-600'>
                        {log.browser} • {log.os}
                      </td>
                      <td className='py-3 px-4'>
                        {log.isSuccessful ? (
                          <span className='inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700'>
                            <CheckCircle2 className='size-3' />
                            Succès
                          </span>
                        ) : (
                          <span className='inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700'>
                            <AlertCircle className='size-3' />
                            Échoué
                          </span>
                        )}
                      </td>
                      <td className='py-3 px-4 text-slate-500'>{log.failureReason || 'Connexion réussie'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* AUDIT LOGS SÉCURITÉ */}
          <div className='rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'>
            <h3 className='text-base font-bold text-[#12304A] mb-1'>
              Journal d'Audit des Actions Administrateur (Audit Logs)
            </h3>
            <p className='text-xs text-slate-500 mb-4'>
              Traçabilité issue de la table PostgreSQL <code className='font-mono'>audit_logs</code>.
            </p>

            <div className='overflow-x-auto'>
              <table className='w-full text-left text-xs'>
                <thead className='border-b border-slate-200 bg-slate-50 uppercase text-slate-500 font-bold tracking-wider'>
                  <tr>
                    <th className='py-3 px-4'>Date</th>
                    <th className='py-3 px-4'>Action</th>
                    <th className='py-3 px-4'>Entité</th>
                    <th className='py-3 px-4'>Adresse IP</th>
                  </tr>
                </thead>
                <tbody className='divide-y divide-slate-100 font-medium'>
                  {auditHistory.map((audit: any) => (
                    <tr key={audit.id} className='hover:bg-slate-50/80 transition-colors'>
                      <td className='py-3 px-4 text-slate-700'>
                        {new Date(audit.date).toLocaleString('fr-FR')}
                      </td>
                      <td className='py-3 px-4 font-bold text-[#0D9488]'>{audit.action}</td>
                      <td className='py-3 px-4 text-slate-600'>{audit.entity}</td>
                      <td className='py-3 px-4 font-mono text-slate-500'>{audit.ip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CONTENU DE L'ONGLET 5: PRÉFÉRENCES */}
      {activeTab === 'preferences' && (
        <div className='max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6 animate-in fade-in duration-300'>
          <div>
            <h3 className='text-base font-bold text-[#12304A]'>Préférences d'Affichage & Notifications</h3>
            <p className='text-xs text-slate-500'>
              Personnalisez les formats régionaux et vos canaux d'alertes.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className='space-y-4'>
            <div>
              <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5'>
                Langue de l'interface
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className='w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0D9488] focus:outline-none'
              >
                <option value='fr'>Français (France / Tunisie / Suisse)</option>
                <option value='en'>English</option>
              </select>
            </div>

            <div>
              <label className='block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5'>
                Format des dates
              </label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className='w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0D9488] focus:outline-none'
              >
                <option value='DD/MM/YYYY'>DD/MM/YYYY (Ex: 26/11/2026)</option>
                <option value='YYYY-MM-DD'>YYYY-MM-DD (ISO)</option>
              </select>
            </div>

            <div className='space-y-3 pt-3 border-t border-slate-100'>
              <label className='flex items-center gap-3 cursor-pointer'>
                <input
                  type='checkbox'
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
                  className='size-4 rounded text-[#0D9488] focus:ring-[#0D9488]'
                />
                <div>
                  <span className='block text-xs font-bold text-slate-800'>
                    Notifications administratives par email
                  </span>
                  <span className='block text-[11px] text-slate-500'>
                    Recevoir un récapitulatif des commandes et alertes de stock critique.
                  </span>
                </div>
              </label>

              <label className='flex items-center gap-3 cursor-pointer'>
                <input
                  type='checkbox'
                  checked={securityAlerts}
                  onChange={(e) => setSecurityAlerts(e.target.checked)}
                  className='size-4 rounded text-[#0D9488] focus:ring-[#0D9488]'
                />
                <div>
                  <span className='block text-xs font-bold text-slate-800'>
                    Alertes de sécurité instantanées
                  </span>
                  <span className='block text-[11px] text-slate-500'>
                    Alerte en cas de tentative de connexion échouée ou nouvelle session IP.
                  </span>
                </div>
              </label>
            </div>

            <div className='pt-4 flex justify-end'>
              <button
                type='submit'
                disabled={savingProfile}
                className='inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#0B7A70] transition-all cursor-pointer'
              >
                <Save className='size-4' />
                <span>Enregistrer les préférences</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
