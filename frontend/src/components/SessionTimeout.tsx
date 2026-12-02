'use client'

import { useEffect, useRef } from 'react'

import { usePathname, useRouter } from 'next/navigation'

import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'

const IDLE_TIMEOUT_MS = 60 * 60 * 1000 // 60 minutes d'inactivité
const HEARTBEAT_INTERVAL_MS = 4 * 60 * 1000 // Maintien de session actif toutes les 4 minutes
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'click', 'keydown', 'touchstart', 'scroll'] as const

export default function SessionTimeout() {
  const router = useRouter()
  const pathname = usePathname()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastActivityRef = useRef<number>(0)
  const lastHeartbeatRef = useRef<number>(0)

  useEffect(() => {
    if (
      pathname === '/login' ||
      pathname === '/two-steps' ||
      pathname === '/forgot-password' ||
      pathname === '/reset-password'
    ) {
      if (timerRef.current) clearTimeout(timerRef.current)

      return
    }

    const logout = async () => {
      window.sessionStorage.removeItem(TAB_SESSION_KEY)
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined)
      router.replace('/login?expired=1')
      router.refresh()
    }

    const pingSession = async () => {
      try {
        const res = await apiFetch('/auth/me')

        if (res.status === 401) {
          await logout()
        } else if (res.ok) {
          lastHeartbeatRef.current = Date.now()
        }
      } catch {
        // Ignorer les erreurs réseau transitoires
      }
    }

    const resetTimer = () => {
      const now = Date.now()

      lastActivityRef.current = now

      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => void logout(), IDLE_TIMEOUT_MS)

      if (now - lastHeartbeatRef.current >= HEARTBEAT_INTERVAL_MS) {
        lastHeartbeatRef.current = now
        void pingSession()
      }
    }

    const heartbeatInterval = setInterval(() => {
      if (Date.now() - lastActivityRef.current < IDLE_TIMEOUT_MS) {
        void pingSession()
      }
    }, HEARTBEAT_INTERVAL_MS)

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
          void logout()
        } else {
          void pingSession()
        }
      }
    }

    resetTimer()
    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, resetTimer, { passive: true }))
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      clearInterval(heartbeatInterval)
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, resetTimer))
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [pathname, router])

  return null
}
