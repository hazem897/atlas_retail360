import type { Request, RequestHandler } from 'express'

import { query } from '../lib/db.js'
import { verifySessionToken } from '../lib/auth.js'

const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'atlas_session'
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}

const idleTimeoutMinutes = (() => {
  const configured = Number.parseInt(process.env.IDLE_SESSION_TIMEOUT_MINUTES || '60', 10)
  return Number.isFinite(configured) && configured > 0 ? configured : 60
})()

function readCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.cookie

  if (!cookieHeader) return null

  for (const part of cookieHeader.split(';')) {
    const separatorIndex = part.indexOf('=')
    if (separatorIndex === -1) continue

    if (part.slice(0, separatorIndex).trim() === name) {
      try {
        return decodeURIComponent(part.slice(separatorIndex + 1).trim())
      } catch {
        return null
      }
    }
  }

  return null
}

export function getSessionToken(request: Request): string | null {
  const authorization = request.headers.authorization

  if (authorization?.startsWith('Bearer ')) {
    return authorization.slice('Bearer '.length)
  }

  return readCookie(request, SESSION_COOKIE_NAME)
}

export const requireAuth: RequestHandler = async (request, response, next) => {
  const token = getSessionToken(request)
  const admin = token ? verifySessionToken(token) : null

  if (!token || !admin) {
    return response.status(401).json({ success: false, message: 'Session invalide ou expirée.' })
  }

  try {
    const sessions = await query<{ id: number; last_activity: Date | null; created_at: Date }>(
      `SELECT s.id, s.last_activity, s.created_at
       FROM sessions s
       INNER JOIN admins a ON a.id = s.admin_id
       WHERE s.admin_id = $1 AND s.token = $2
         AND s.expires_at > CURRENT_TIMESTAMP AND a.is_active = true`,
      [admin.id, token]
    )

    if (sessions.length === 0) {
      response.clearCookie(SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS)
      return response.status(401).json({ success: false, message: 'Session révoquée ou expirée.' })
    }

    const session = sessions[0]
    const lastActivity = new Date(session.last_activity || session.created_at)
    const idleExpired = Date.now() - lastActivity.getTime() > idleTimeoutMinutes * 60 * 1000

    if (idleExpired) {
      await query('DELETE FROM sessions WHERE id = $1', [session.id])
      response.clearCookie(SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS)
      return response.status(401).json({ success: false, message: 'Session expirée pour inactivité.' })
    }

    response.locals.admin = admin
    response.locals.sessionToken = token
    await query('UPDATE sessions SET last_activity = CURRENT_TIMESTAMP WHERE id = $1', [session.id])

    return next()
  } catch (error) {
    console.error('Erreur de vérification de session :', error)
    return response.status(503).json({ success: false, message: 'Service de base de données indisponible.' })
  }
}
