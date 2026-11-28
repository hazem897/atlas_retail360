import { randomBytes, randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { Router } from 'express'
import type { PoolClient } from 'pg'

import { hashPassword, verifyPassword } from '../lib/auth.js'
import { pool, query } from '../lib/db.js'
import { requireAuth } from '../middleware/auth.js'
import { sendAccountCredentialsEmail } from '../lib/mailer.js'

const router = Router()
const uploadDirectory = path.resolve(process.cwd(), 'uploads', 'avatars')
const publicBackendUrl = (process.env.BACKEND_PUBLIC_URL || 'http://localhost:5000').replace(/\/+$/, '')
const MAX_AVATAR_SIZE = 5 * 1024 * 1024

router.use(requireAuth)

function parseUserAgent(userAgent: string) {
  let browser = 'Navigateur Web'

  if (userAgent.includes('Edg/')) browser = 'Microsoft Edge'
  else if (userAgent.includes('Chrome/')) browser = 'Google Chrome'
  else if (userAgent.includes('Firefox/')) browser = 'Mozilla Firefox'
  else if (userAgent.includes('Safari/') && !userAgent.includes('Chrome')) browser = 'Apple Safari'

  let os = 'Système inconnu'

  if (userAgent.includes('Windows NT 10.0')) os = 'Windows 10 / 11'
  else if (userAgent.includes('Windows')) os = 'Windows'
  else if (userAgent.includes('Mac OS')) os = 'macOS'
  else if (userAgent.includes('Linux')) os = 'Linux'
  else if (userAgent.includes('Android')) os = 'Android'
  else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS'

  return { browser, os }
}

function getClientIp(request: { headers: { [key: string]: string | string[] | undefined }; ip?: string }) {
  const forwardedFor = request.headers['x-forwarded-for']
  const forwardedIp = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor?.split(',')[0]

  return forwardedIp?.trim() || request.ip || '127.0.0.1'
}

router.get('/profile', async (_request, response) => {
  try {
    const adminId = response.locals.admin.id
    const currentToken = response.locals.sessionToken
    const admins = await query<{
      id: number
      name: string
      first_name: string | null
      last_name: string | null
      email: string
      phone: string | null
      role: string
      avatar_url: string | null
      created_at: Date
      password_changed_at: Date | null
      language: string | null
      date_format: string | null
      email_notifications: boolean | null
      security_alerts: boolean | null
    }>(
      `SELECT id, name, first_name, last_name, email, phone, role, avatar_url,
              created_at, password_changed_at, language, date_format,
              email_notifications, security_alerts
       FROM admins WHERE id = $1`,
      [adminId]
    )

    if (admins.length === 0) {
      return response.status(404).json({ success: false, message: 'Administrateur introuvable.' })
    }

    const admin = admins[0]
    const permissionsMap: Record<string, string[]> = {
      SUPER_ADMIN: [
        'Gestion totale des utilisateurs & rôles',
        'Accès complet aux données financières & marges',
        'Gestion des magasins (Tunisie, France, Suisse)',
        'Contrôle des stocks & réassorts',
        'Exportation & configuration des rapports Power BI',
        'Consultation des journaux d’audit & logs de sécurité',
      ],
      ADMIN: [
        'Accès complet aux données commerciales',
        'Gestion des magasins & stocks',
        'Consultation des clients & segments',
        'Rapports analytiques',
      ],
      ZONE_MANAGER: ['Gestion des magasins de la zone assignée', 'Suivi des stocks & commandes locales'],
      MANAGER: ['Consultation des commandes & clients du magasin'],
    }
    const sessions = await query<{
      id: number
      token: string
      user_agent: string | null
      ip_address: string | null
      expires_at: Date
      created_at: Date
      last_activity: Date | null
      location: string | null
    }>(
      `SELECT id, token, user_agent, ip_address, expires_at, created_at, last_activity, location
       FROM sessions
       WHERE admin_id = $1 AND expires_at > CURRENT_TIMESTAMP
       ORDER BY last_activity DESC`,
      [adminId]
    )
    const loginHistory = await query<{
      id: number
      ip_address: string | null
      user_agent: string | null
      is_successful: boolean
      failure_reason: string | null
      attempted_at: Date
    }>(
      `SELECT id, ip_address, user_agent, is_successful, failure_reason, attempted_at
       FROM login_attempts
       WHERE LOWER(email) = LOWER($1)
       ORDER BY attempted_at DESC
       LIMIT 10`,
      [admin.email]
    )
    const auditHistory = await query<{
      id: number
      action: string
      entity: string
      entity_id: string | null
      details: unknown
      ip_address: string | null
      created_at: Date
    }>(
      `SELECT id, action, entity, entity_id, details, ip_address, created_at
       FROM audit_logs
       WHERE admin_id = $1
       ORDER BY created_at DESC
       LIMIT 10`,
      [adminId]
    )

    return response.json({
      success: true,
      admin: {
        id: admin.id,
        name: admin.name,
        firstName: admin.first_name || '',
        lastName: admin.last_name || '',
        email: admin.email,
        phone: admin.phone || '',
        role: admin.role,
        avatarUrl: admin.avatar_url || '',
        createdAt: admin.created_at,
        passwordChangedAt: admin.password_changed_at || admin.created_at,
        permissions: permissionsMap[admin.role] || permissionsMap.ADMIN,
        preferences: {
          language: admin.language || 'fr',
          dateFormat: admin.date_format || 'DD/MM/YYYY',
          emailNotifications: admin.email_notifications ?? true,
          securityAlerts: admin.security_alerts ?? true,
        },
        twoFactorStatus: {
          enabled: true,
          method: 'Gmail OTP (6 chiffres)',
          email: admin.email,
          validitySeconds: 90,
        },
      },
      sessions: sessions.map((session) => {
        const { browser, os } = parseUserAgent(session.user_agent || '')

        return {
          id: session.id,
          isCurrent: session.token === currentToken,
          browser,
          os,
          ipAddress: session.ip_address || '127.0.0.1',
          location: session.location || 'Tunis, Tunisie',
          createdAt: session.created_at,
          lastActivity: session.last_activity || session.created_at,
        }
      }),
      loginHistory: loginHistory.map((login) => {
        const { browser, os } = parseUserAgent(login.user_agent || '')

        return {
          id: login.id,
          ip: login.ip_address || '127.0.0.1',
          browser,
          os,
          isSuccessful: login.is_successful,
          failureReason: login.failure_reason,
          date: login.attempted_at,
        }
      }),
      auditHistory: auditHistory.map((audit) => ({
        id: audit.id,
        action: audit.action,
        entity: audit.entity,
        entityId: audit.entity_id,
        details: audit.details,
        ip: audit.ip_address,
        date: audit.created_at,
      })),
    })
  } catch (error) {
    console.error('Erreur profile API GET:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors du chargement du profil.' })
  }
})

router.put('/profile', async (request, response) => {
  try {
    const { firstName, lastName, phone, avatarUrl, preferences } = request.body
    const currentAdmin = response.locals.admin
    const fullName = `${firstName || ''} ${lastName || ''}`.trim() || currentAdmin.name

    await query(
      `UPDATE admins
       SET name = $1, first_name = $2, last_name = $3, phone = $4, avatar_url = $5,
           language = $6, date_format = $7, email_notifications = $8, security_alerts = $9,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $10`,
      [
        fullName,
        firstName || null,
        lastName || null,
        phone || null,
        avatarUrl || null,
        preferences?.language || 'fr',
        preferences?.dateFormat || 'DD/MM/YYYY',
        preferences?.emailNotifications ?? true,
        preferences?.securityAlerts ?? true,
        currentAdmin.id,
      ]
    )
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'UPDATE_PROFILE',
        'ADMIN',
        currentAdmin.id.toString(),
        JSON.stringify({ updatedFields: ['name', 'firstName', 'lastName', 'preferences'] }),
        getClientIp(request),
      ]
    )

    return response.json({ success: true, message: 'Profil mis à jour avec succès.' })
  } catch (error) {
    console.error('Erreur profile API PUT:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors de la mise à jour.' })
  }
})

router.post('/profile/change-password', async (request, response) => {
  try {
    const { currentPassword, newPassword } = request.body

    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return response.status(400).json({
        success: false,
        message: 'Le mot de passe actuel et le nouveau mot de passe sont requis.',
      })
    }

    if (newPassword.length < 8) {
      return response.status(400).json({
        success: false,
        message: 'Le nouveau mot de passe doit comporter au moins 8 caractères.',
      })
    }

    const currentAdmin = response.locals.admin
    const admins = await query<{ id: number; password_hash: string }>(
      'SELECT id, password_hash FROM admins WHERE id = $1',
      [currentAdmin.id]
    )

    if (admins.length === 0) {
      return response.status(404).json({ success: false, message: 'Administrateur introuvable.' })
    }

    if (!(await verifyPassword(currentPassword, admins[0].password_hash))) {
      return response.status(400).json({ success: false, message: 'Le mot de passe actuel saisi est incorrect.' })
    }

    await query(
      `UPDATE admins
       SET password_hash = $1, password_changed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [await hashPassword(newPassword), currentAdmin.id]
    )
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'CHANGE_PASSWORD',
        'ADMIN',
        currentAdmin.id.toString(),
        JSON.stringify({ reason: 'User initiated password update' }),
        getClientIp(request),
      ]
    )

    return response.json({ success: true, message: 'Votre mot de passe a été modifié avec succès.' })
  } catch (error) {
    console.error('Erreur change-password API:', error)
    return response.status(500).json({
      success: false,
      message: 'Erreur interne lors de la modification du mot de passe.',
    })
  }
})

router.post('/profile/revoke-sessions', async (request, response) => {
  try {
    const currentAdmin = response.locals.admin
    const currentToken = response.locals.sessionToken

    if (!currentToken) {
      return response.status(400).json({ success: false, message: 'Aucune session active trouvée.' })
    }

    const deletedSessions = await query<{ id: number }>(
      'DELETE FROM sessions WHERE admin_id = $1 AND token != $2 RETURNING id',
      [currentAdmin.id, currentToken]
    )
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'TERMINATE_OTHER_SESSIONS',
        'SESSIONS',
        currentAdmin.id.toString(),
        JSON.stringify({ revokedCount: deletedSessions.length }),
        getClientIp(request),
      ]
    )

    return response.json({
      success: true,
      message: 'Toutes les autres sessions ont été déconnectées avec succès.',
    })
  } catch (error) {
    console.error('Erreur revoke-sessions API:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors de la révocation des sessions.' })
  }
})

router.get('/users', async (_request, response) => {
  const currentAdmin = response.locals.admin
  if (currentAdmin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Seuls les super administrateurs peuvent gérer les utilisateurs.' })
  }

  try {
    const users = await query<{
      id: number
      name: string
      email: string
      role: string
      is_active: boolean
      created_at: Date
    }>(`
      SELECT id, name, email, role, is_active, created_at
      FROM admins
      WHERE role IN ('MANAGER', 'ZONE_MANAGER')
      ORDER BY created_at DESC
    `)
    const zones = await query<{ admin_id: number; country: string; city: string | null }>(`
      SELECT admin_id, country, city
      FROM admin_zone_assignments
      ORDER BY country, city
    `)

    return response.json({
      success: true,
      users: users.map((user) => ({
        ...user,
        zones: zones
          .filter((zone) => zone.admin_id === user.id)
          .map((zone) => ({ country: zone.country, city: zone.city })),
      })),
    })
  } catch (error) {
    console.error('Erreur users API:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors du chargement des utilisateurs.' })
  }
})

router.get('/zones', async (_request, response) => {
  const currentAdmin = response.locals.admin
  if (currentAdmin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Accès réservé aux super administrateurs.' })
  }

  try {
    const zones = await query<{ country: string; city: string }>(`
      SELECT DISTINCT country, city
      FROM stores
      WHERE is_active = true
      ORDER BY country, city
    `)
    return response.json({ success: true, zones })
  } catch (error) {
    console.error('Erreur zones API:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors du chargement des zones.' })
  }
})

router.post('/users', async (request, response) => {
  const currentAdmin = response.locals.admin
  if (currentAdmin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Seuls les super administrateurs peuvent créer des utilisateurs.' })
  }

  try {
    const { name, email, role, zones = [] } = request.body
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
    const normalizedName = typeof name === 'string' ? name.trim() : ''

    if (!normalizedName || !normalizedEmail) {
      return response.status(400).json({ success: false, message: 'Nom et email requis.' })
    }
    if (!['MANAGER', 'ZONE_MANAGER'].includes(role)) {
      return response.status(400).json({ success: false, message: 'Rôle invalide.' })
    }
    if (role === 'ZONE_MANAGER' && (!Array.isArray(zones) || zones.length === 0)) {
      return response.status(400).json({ success: false, message: 'Au moins une zone est requise.' })
    }

    const existing = await query<{ id: number }>('SELECT id FROM admins WHERE LOWER(email) = $1', [normalizedEmail])
    if (existing.length > 0) {
      return response.status(409).json({
        success: false,
        canResend: true,
        userId: existing[0].id,
        message: 'Un utilisateur utilise déjà cet email. Utilisez « Renvoyer les accès ».',
      })
    }

    const temporaryPassword = randomBytes(9).toString('base64url')
    const passwordHash = await hashPassword(temporaryPassword)
    const created = await query<{ id: number }>(
      `INSERT INTO admins (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id`,
      [normalizedName, normalizedEmail, passwordHash, role]
    )
    const createdAdminId = created[0].id

    if (role === 'ZONE_MANAGER') {
      for (const zone of zones) {
        if (!zone || typeof zone.country !== 'string') continue
        await query(
          `INSERT INTO admin_zone_assignments (admin_id, country, city)
           VALUES ($1, $2, $3)
           ON CONFLICT (admin_id, country, city) DO NOTHING`,
          [createdAdminId, zone.country, typeof zone.city === 'string' && zone.city ? zone.city : null]
        )
      }
    }

    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'CREATE_USER',
        role,
        createdAdminId.toString(),
        JSON.stringify({ name: normalizedName, email: normalizedEmail, role, zones }),
        getClientIp(request),
      ]
    )

    const loginUrl = (process.env.FRONTEND_PUBLIC_URL || 'http://localhost:3000').replace(/\/+$/, '') + '/login'
    const emailSent = await sendAccountCredentialsEmail(normalizedEmail, normalizedName, role, temporaryPassword, loginUrl)

    return response.status(emailSent ? 201 : 502).json({
      success: emailSent,
      message: emailSent
        ? `Les identifiants et le lien d'accès ont bien été envoyés par email à l'adresse ${normalizedEmail}. (Pensez à vérifier la boîte de réception et le dossier Courriers indésirables / Spams).`
        : 'Compte créé, mais le serveur de messagerie a refusé l’envoi. Vérifiez la configuration SMTP puis renvoyez les accès.',
      user: { id: createdAdminId, name: normalizedName, email: normalizedEmail, role, zones },
    })
  } catch (error) {
    console.error('Erreur création utilisateur:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors de la création de l utilisateur.' })
  }
})

router.post('/users/:id/resend-credentials', async (request, response) => {
  const currentAdmin = response.locals.admin
  if (currentAdmin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Seuls les super administrateurs peuvent renvoyer les accès.' })
  }

  try {
    const userId = Number.parseInt(request.params.id, 10)
    if (!Number.isInteger(userId) || userId <= 0) {
      return response.status(400).json({ success: false, message: 'Utilisateur invalide.' })
    }

    const users = await query<{ id: number; name: string; email: string; role: string }>(
      'SELECT id, name, email, role FROM admins WHERE id = $1 AND role IN ($2, $3)',
      [userId, 'MANAGER', 'ZONE_MANAGER']
    )
    if (users.length === 0) {
      return response.status(404).json({ success: false, message: 'Utilisateur introuvable.' })
    }

    const user = users[0]
    const temporaryPassword = randomBytes(9).toString('base64url')
    const loginUrl = (process.env.FRONTEND_PUBLIC_URL || 'http://localhost:3000').replace(/\/+$/, '') + '/login'
    const client = await pool.connect()

    try {
      await client.query('BEGIN')
      await client.query(
        'UPDATE admins SET password_hash = $1, password_changed_at = NULL, is_active = true, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [await hashPassword(temporaryPassword), user.id]
      )

      const emailSent = await sendAccountCredentialsEmail(
        user.email,
        user.name,
        user.role,
        temporaryPassword,
        loginUrl
      )
      if (!emailSent) {
        await client.query('ROLLBACK')
        return response.status(502).json({
          success: false,
          message: 'Email non envoyé : le mot de passe précédent reste valide. Vérifiez la configuration SMTP puis réessayez.',
        })
      }

      await client.query(
        `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          currentAdmin.id,
          'RESEND_CREDENTIALS',
          user.role,
          user.id.toString(),
          JSON.stringify({ email: user.email }),
          getClientIp(request),
        ]
      )
      await client.query('COMMIT')
      return response.json({
        success: true,
        message: `Les nouveaux accès ont bien été envoyés par email à l'adresse ${user.email}. (Pensez à vérifier la boîte de réception et le dossier Courriers indésirables / Spams).`,
      })
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    } finally {
      client.release()
    }
  } catch (error) {
    console.error('Erreur renvoi des accès:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors du renvoi des accès.' })
  }
})

router.delete('/users/:id', async (request, response) => {
  const currentAdmin = response.locals.admin
  if (currentAdmin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Seuls les super administrateurs peuvent supprimer des utilisateurs.' })
  }

  const userId = Number.parseInt(request.params.id, 10)
  if (!Number.isInteger(userId) || userId <= 0) {
    return response.status(400).json({ success: false, message: 'Utilisateur invalide.' })
  }

  let client: PoolClient | null = null
  try {
    client = await pool.connect()
    await client.query('BEGIN')
    const deleted = await client.query<{ id: number; name: string; email: string; role: string }>(
      `DELETE FROM admins
       WHERE id = $1 AND role IN ('MANAGER', 'ZONE_MANAGER')
       RETURNING id, name, email, role`,
      [userId]
    )

    if (deleted.rowCount === 0) {
      await client.query('ROLLBACK')
      return response.status(404).json({ success: false, message: 'Utilisateur introuvable ou non supprimable.' })
    }

    const user = deleted.rows[0]
    await client.query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, 'DELETE_USER', $2, $3, $4, $5)`,
      [
        currentAdmin.id,
        user.role,
        user.id.toString(),
        JSON.stringify({ name: user.name, email: user.email }),
        getClientIp(request),
      ]
    )
    await client.query('COMMIT')

    return response.json({ success: true, message: `${user.name} a été supprimé.` })
  } catch (error) {
    if (client) await client.query('ROLLBACK')
    console.error('Erreur suppression utilisateur:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors de la suppression de l’utilisateur.' })
  } finally {
    client?.release()
  }
})

router.post('/profile/upload-avatar', async (request, response) => {
  try {
    const { mimeType, data } = request.body
    const extensions: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
    }

    if (typeof mimeType !== 'string' || !extensions[mimeType] || typeof data !== 'string') {
      return response.status(400).json({ success: false, message: 'Fichier image invalide.' })
    }

    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(data) || data.length > Math.ceil(MAX_AVATAR_SIZE * 4 / 3) + 4) {
      return response.status(400).json({ success: false, message: 'L image est invalide ou trop volumineuse.' })
    }

    const image = Buffer.from(data, 'base64')

    if (image.length === 0 || image.length > MAX_AVATAR_SIZE) {
      return response.status(400).json({
        success: false,
        message: 'L image est trop volumineuse. La taille maximale autorisée est de 5 Mo.',
      })
    }

    const filename = `avatar_admin_${response.locals.admin.id}_${randomUUID()}${extensions[mimeType]}`
    const filePath = path.join(uploadDirectory, filename)
    const avatarUrl = `${publicBackendUrl}/uploads/avatars/${filename}`

    await mkdir(uploadDirectory, { recursive: true })
    await writeFile(filePath, image, { flag: 'wx' })

    try {
      await query('UPDATE admins SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
        avatarUrl,
        response.locals.admin.id,
      ])
    } catch (error) {
      await unlink(filePath)
      throw error
    }

    return response.json({
      success: true,
      message: 'Photo de profil mise à jour avec succès.',
      avatarUrl,
    })
  } catch (error) {
    console.error('Erreur upload avatar API:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors de l upload.' })
  }
})

router.get('/audit', async (_request, response) => {
  if (response.locals.admin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Accès réservé aux super administrateurs.' })
  }
  try {
    const attempts = await query(
      'SELECT id, email, ip_address, is_successful, failure_reason, attempted_at FROM login_attempts ORDER BY attempted_at DESC LIMIT 20'
    )
    const audits = await query(`
      SELECT al.id, al.action, al.entity, al.details, al.created_at, ad.name as admin_name
      FROM audit_logs al
      LEFT JOIN admins ad ON al.admin_id = ad.id
      ORDER BY al.created_at DESC
      LIMIT 20
    `)

    return response.json({ success: true, attempts, audits })
  } catch (error) {
    console.error('Erreur audit API:', error)
    return response.status(500).json({ success: false, message: 'Erreur lors du chargement des journaux.' })
  }
})

export default router
