'use client'

import { useEffect, useRef } from 'react'

import { usePathname, useRouter } from 'next/navigation'

import { apiFetch } from '@/lib/api'
import { TAB_SESSION_KEY } from '@/lib/session'

const IDLE_TIMEOUT_MS = 15 * 60 * 1000
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'scroll'] as const

export default function SessionTimeout() {
  const router = useRouter()
  const pathname = usePathname()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (pathname === '/login' || pathname === '/two-steps') {
      if (timerRef.current) clearTimeout(timerRef.current)

      return
    }

    const logout = async () => {
      window.sessionStorage.removeItem(TAB_SESSION_KEY)
      await apiFetch('/auth/logout', { method: 'POST' }).catch(() => undefined)
      router.replace('/login')
      router.refresh()
    }

    const resetTimer = () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => void logout(), IDLE_TIMEOUT_MS)
    }

    resetTimer()
    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, resetTimer, { passive: true }))

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, resetTimer))
    }
  }, [pathname, router])

  return null
}
