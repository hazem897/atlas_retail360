'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

import { apiFetch } from '@/lib/api'

export interface AdminProfile {
  id: number
  name: string
  firstName?: string
  lastName?: string
  email: string
  role: string
  avatarUrl?: string
  zones?: Array<{ country: string; city: string | null }>
}

interface AdminContextType {
  admin: AdminProfile | null
  loading: boolean
  refreshAdmin: () => Promise<void>
  updateAdminLocally: (updated: Partial<AdminProfile>) => void
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshAdmin = useCallback(async () => {
    try {
      const res = await apiFetch('/auth/me')

      if (res.ok) {
        const data = await res.json()

        if (data.authenticated && data.admin) {
          setAdmin(data.admin)
        }
      }
    } catch (err) {
      console.error('Erreur refresh admin:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshAdmin()
  }, [refreshAdmin])

  const updateAdminLocally = useCallback((updated: Partial<AdminProfile>) => {
    setAdmin((prev) => (prev ? { ...prev, ...updated } : (updated as AdminProfile)))
  }, [])

  return (
    <AdminContext.Provider value={{ admin, loading, refreshAdmin, updateAdminLocally }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)

  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider')
  }

  return context
}
