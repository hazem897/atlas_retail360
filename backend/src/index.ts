import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import crypto from 'node:crypto'
import path from 'node:path'
import type { PoolClient } from 'pg'
import { pool, query } from './lib/db.js'
import {
  verifyPassword,
  hashPassword,
  hashOtp,
  verifyOtpHash,
  generateOtp,
  signSessionToken,
} from './lib/auth.js'
import { sendOtpEmail, sendPasswordResetEmail } from './lib/mailer.js'
import { getSessionToken, requireAuth } from './middleware/auth.js'
import adminRouter from './routes/admin.js'
import dataQualityRouter from './routes/data-quality.js'

dotenv.config()

const app = express()
const PORT = Number(process.env.PORT || 5000)
const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'atlas_session'
const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
}
const allowedOrigins = (process.env.FRONTEND_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

function isDatabaseUnavailable(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false

  const code = 'code' in error ? error.code : undefined
  const message = 'message' in error ? error.message : undefined

  return (
    code === 'ECONNREFUSED' ||
    (typeof message === 'string' &&
      (message.includes('Connection refused') || message.includes('connect ECONNREFUSED')))
  )
}

async function getAccessibleStoreIds(admin: { id: number; role: string }): Promise<number[] | null> {
  if (admin.role !== 'ZONE_MANAGER') return null

  const assignments = await query<{ country: string; city: string | null }>(
    'SELECT country, city FROM admin_zone_assignments WHERE admin_id = $1',
    [admin.id]
  )

  if (assignments.length === 0) return []

  const whereParts: string[] = []
  const parameters: string[] = []

  assignments.forEach((assignment) => {
    if (assignment.city) {
      parameters.push(assignment.country, assignment.city)
      whereParts.push(`(country = $${parameters.length - 1} AND city = $${parameters.length})`)
    } else {
      parameters.push(assignment.country)
      whereParts.push(`country = $${parameters.length}`)
    }
  })

  const stores = await query<{ id: number }>(
    `SELECT id FROM stores WHERE is_active = true AND (${whereParts.join(' OR ')})`,
    parameters
  )

  return stores.map((store) => store.id)
}

// Middlewares
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Origine non autorisée.'))
    },
    credentials: true,
  })
)
app.use(express.json({ limit: '7mb' }))
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')))
app.use('/api/admin', adminRouter)
app.use('/api/data-quality', dataQualityRouter)

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1')
    return res.json({ success: true, service: 'backend', database: 'connected' })
  } catch (error) {
    console.error('Erreur health check PostgreSQL :', error)
    return res.status(503).json({ success: false, service: 'backend', database: 'unavailable' })
  }
})

// ----------------------------------------------------
// ROUTES D'AUTHENTIFICATION & 2FA
// ----------------------------------------------------

// 1. Login (Étape 1)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const ip = req.ip || '127.0.0.1'
    const userAgent = req.headers['user-agent'] || 'Unknown'

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis.' })
    }

    const trimmedEmail = email.trim().toLowerCase()

    const admins = await query<{
      id: number
      name: string
      email: string
      password_hash: string
      is_active: boolean
    }>('SELECT id, name, email, password_hash, is_active FROM admins WHERE LOWER(email) = $1', [trimmedEmail])

    if (admins.length === 0 || !admins[0].is_active) {
      await query(
        'INSERT INTO login_attempts (email, ip_address, user_agent, is_successful, failure_reason) VALUES ($1, $2, $3, false, $4)',
        [trimmedEmail, ip, userAgent, 'Identifiants invalides ou compte inactif']
      )
      return res.status(401).json({ success: false, message: 'Identifiants invalides ou compte non autorisé.' })
    }

    const admin = admins[0]
    const isValid = await verifyPassword(password, admin.password_hash)

    if (!isValid) {
      await query(
        'INSERT INTO login_attempts (email, ip_address, user_agent, is_successful, failure_reason) VALUES ($1, $2, $3, false, $4)',
        [trimmedEmail, ip, userAgent, 'Mot de passe incorrect']
      )
      return res.status(401).json({ success: false, message: 'Identifiants invalides ou compte non autorisé.' })
    }

    // Génération de l'OTP (Étape 2)
    const otpCode = generateOtp()
    const otpHash = await hashOtp(otpCode)
    const expiresAt = new Date(Date.now() + 90 * 1000)

    await query('UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false', [admin.id])
    await query('INSERT INTO otp_verifications (admin_id, email, otp_hash, expires_at) VALUES ($1, $2, $3, $4)', [
      admin.id,
      admin.email,
      otpHash,
      expiresAt,
    ])

    if (!(await sendOtpEmail(admin.email, admin.name, otpCode))) {
      await query('UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false', [admin.id])
      return res.status(502).json({ success: false, message: 'Impossible d envoyer le code de vérification.' })
    }

    await query(
      'INSERT INTO login_attempts (email, ip_address, user_agent, is_successful, failure_reason) VALUES ($1, $2, $3, true, $4)',
      [trimmedEmail, ip, userAgent, 'Étape 1 validée - OTP envoyé']
    )

    return res.json({
      success: true,
      requiresOtp: true,
      message: 'Code de vérification envoyé à votre adresse email.',
      email: admin.email,
    })
  } catch (error) {
    console.error('Erreur Backend Login :', error)

    if (isDatabaseUnavailable(error)) {
      return res.status(503).json({
        success: false,
        message:
          'La base de données PostgreSQL est arrêtée. Veuillez démarrer PostgreSQL puis réessayer.',
      })
    }

    return res.status(500).json({ success: false, message: 'Erreur interne serveur.' })
  }
})

// 2. Verify OTP (Étape 2)
app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body
    const ip = req.ip || '127.0.0.1'
    const userAgent = req.headers['user-agent'] || 'Unknown'

    if (typeof email !== 'string' || typeof otp !== 'string' || !email.trim() || !otp.trim()) {
      return res.status(400).json({ success: false, message: 'Email et code OTP requis.' })
    }

    const trimmedEmail = email.trim().toLowerCase()
    const trimmedOtp = otp.trim()

    const admins = await query<{
      id: number
      name: string
      email: string
      role: string
    }>('SELECT id, name, email, role FROM admins WHERE LOWER(email) = $1 AND is_active = true', [trimmedEmail])

    if (admins.length === 0) {
      return res.status(400).json({ success: false, message: 'Code de vérification invalide ou expiré.' })
    }

    const admin = admins[0]

    const otps = await query<{
      id: number
      otp_hash: string
      attempts: number
      max_attempts: number
      expires_at: Date
      is_used: boolean
    }>(
      'SELECT id, otp_hash, attempts, max_attempts, expires_at, is_used FROM otp_verifications WHERE admin_id = $1 AND is_used = false ORDER BY id DESC LIMIT 1',
      [admin.id]
    )

    if (otps.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucun code de vérification en attente.' })
    }

    const otpRecord = otps[0]

    if (otpRecord.attempts >= otpRecord.max_attempts || new Date() > new Date(otpRecord.expires_at)) {
      await query('UPDATE otp_verifications SET is_used = true WHERE id = $1', [otpRecord.id])
      return res.status(400).json({ success: false, message: 'Code expiré ou tentatives épuisées.' })
    }

    await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [otpRecord.id])

    const isValid = await verifyOtpHash(trimmedOtp, otpRecord.otp_hash)
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Code OTP incorrect.' })
    }

    await query('UPDATE otp_verifications SET is_used = true WHERE id = $1', [otpRecord.id])

    const sessionUser = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    }
    const token = signSessionToken(sessionUser)
    const sessionExpiresAt = new Date(Date.now() + 8 * 3600 * 1000)

    await query('INSERT INTO sessions (admin_id, token, user_agent, ip_address, expires_at) VALUES ($1, $2, $3, $4, $5)', [
      admin.id,
      token,
      userAgent,
      ip,
      sessionExpiresAt,
    ])

    await query('INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address) VALUES ($1, $2, $3, $4, $5, $6)', [
      admin.id,
      'LOGIN_SUCCESS',
      'AUTH',
      admin.id.toString(),
      JSON.stringify({ method: '2FA_OTP' }),
      ip,
    ])

    return res.cookie(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS).json({
      success: true,
      message: 'Authentification 2FA réussie.',
      user: sessionUser,
    })
  } catch (error) {
    console.error('Erreur Backend Verify OTP :', error)
    return res.status(500).json({ success: false, message: 'Erreur interne serveur.' })
  }
})

// 3. Resend OTP
app.post('/api/auth/resend-otp', async (req, res) => {
  try {
    const { email } = req.body
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email requis.' })
    }

    const trimmedEmail = email.trim().toLowerCase()
    const admins = await query<{ id: number; name: string; email: string }>(
      'SELECT id, name, email FROM admins WHERE LOWER(email) = $1 AND is_active = true',
      [trimmedEmail]
    )

    if (admins.length > 0) {
      const admin = admins[0]
      const otpCode = generateOtp()
      const otpHash = await hashOtp(otpCode)
      const expiresAt = new Date(Date.now() + 90 * 1000)

      await query('UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false', [admin.id])
      await query('INSERT INTO otp_verifications (admin_id, email, otp_hash, expires_at) VALUES ($1, $2, $3, $4)', [
        admin.id,
        admin.email,
        otpHash,
        expiresAt,
      ])
      if (!(await sendOtpEmail(admin.email, admin.name, otpCode))) {
        await query('UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false', [admin.id])
        return res.status(502).json({ success: false, message: 'Impossible d envoyer le code de vérification.' })
      }
    }

    return res.json({ success: true, message: 'Un nouveau code OTP a été envoyé si l\'adresse est enregistrée.' })
  } catch (error) {
    console.error('Erreur API Resend OTP :', error)
    return res.status(500).json({ success: false, message: 'Erreur lors du renvoi.' })
  }
})

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Adresse email requise.' })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const admins = await query<{ id: number; name: string; email: string; is_active: boolean }>(
      'SELECT id, name, email, is_active FROM admins WHERE LOWER(email) = $1',
      [normalizedEmail]
    )

    if (admins.length === 0 || !admins[0].is_active) {
      return res.json({
        success: true,
        message: 'Si cette adresse email existe, un lien de réinitialisation sécurisé vient de lui être envoyé.',
      })
    }

    const admin = admins[0]
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    await query('UPDATE password_reset_tokens SET is_used = true WHERE admin_id = $1 AND is_used = false', [
      admin.id,
    ])
    await query(
      'INSERT INTO password_reset_tokens (admin_id, email, token, expires_at) VALUES ($1, $2, $3, $4)',
      [admin.id, admin.email, token, expiresAt]
    )

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    const resetUrl = new URL('/reset-password', frontendUrl)
    resetUrl.searchParams.set('token', token)

    if (!(await sendPasswordResetEmail(admin.email, admin.name, resetUrl.toString()))) {
      await query('UPDATE password_reset_tokens SET is_used = true WHERE token = $1', [token])
      return res.status(502).json({ success: false, message: 'Impossible d envoyer le lien de réinitialisation.' })
    }

    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        admin.id,
        'REQUEST_PASSWORD_RESET',
        'AUTH',
        admin.id.toString(),
        JSON.stringify({ email: admin.email }),
        req.ip || '127.0.0.1',
      ]
    )

    return res.json({
      success: true,
      message: 'Si cette adresse email existe, un lien de réinitialisation sécurisé vient de lui être envoyé.',
    })
  } catch (error) {
    console.error('Erreur API Forgot Password :', error)
    return res.status(500).json({ success: false, message: 'Erreur interne lors de la demande.' })
  }
})

app.post('/api/auth/reset-password', async (req, res) => {
  const { token, newPassword } = req.body

  if (typeof token !== 'string' || typeof newPassword !== 'string' || !token || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Le jeton de sécurité et le nouveau mot de passe sont requis.',
    })
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Le mot de passe doit comporter au moins 8 caractères.',
    })
  }

  let client: PoolClient | undefined

  try {
    client = await pool.connect()
    await client.query('BEGIN')
    const tokenResult = await client.query<{
      id: number
      admin_id: number
      expires_at: Date
      is_used: boolean
    }>(
      'SELECT id, admin_id, expires_at, is_used FROM password_reset_tokens WHERE token = $1 FOR UPDATE',
      [token]
    )

    if (tokenResult.rows.length === 0) {
      await client.query('ROLLBACK')
      return res.status(400).json({ success: false, message: 'Ce lien de réinitialisation est invalide ou a expiré.' })
    }

    const resetRecord = tokenResult.rows[0]

    if (resetRecord.is_used || new Date() > new Date(resetRecord.expires_at)) {
      await client.query('ROLLBACK')
      return res.status(400).json({
        success: false,
        message: resetRecord.is_used
          ? 'Ce lien a déjà été utilisé.'
          : 'Ce lien de réinitialisation a expiré (validité 15 minutes).',
      })
    }

    const newHash = await hashPassword(newPassword)

    await client.query(
      'UPDATE admins SET password_hash = $1, password_changed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newHash, resetRecord.admin_id]
    )
    await client.query('UPDATE password_reset_tokens SET is_used = true WHERE id = $1', [resetRecord.id])
    await client.query('DELETE FROM sessions WHERE admin_id = $1', [resetRecord.admin_id])
    await client.query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        resetRecord.admin_id,
        'RESET_PASSWORD_SUCCESS',
        'AUTH',
        resetRecord.admin_id.toString(),
        JSON.stringify({ method: 'EMAIL_RESET_LINK' }),
        req.ip || '127.0.0.1',
      ]
    )

    await client.query('COMMIT')
    return res.json({
      success: true,
      message: 'Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter.',
    })
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK')
      } catch (rollbackError) {
        console.error('Erreur lors de l annulation du reset password :', rollbackError)
      }
    }

    console.error('Erreur API Reset Password :', error)
    return res.status(500).json({ success: false, message: 'Erreur lors de la réinitialisation.' })
  } finally {
    client?.release()
  }
})

app.get('/api/auth/me', requireAuth, async (_req, res) => {
  try {
    const currentAdmin = res.locals.admin
    const admins = await query<{
      id: number
      name: string
      first_name: string | null
      last_name: string | null
      email: string
      role: string
      avatar_url: string | null
    }>(
      'SELECT id, name, first_name, last_name, email, role, avatar_url FROM admins WHERE id = $1 AND is_active = true',
      [currentAdmin.id]
    )

    if (admins.length === 0) {
      res.clearCookie(SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS)
      return res.status(404).json({ authenticated: false, message: 'Administrateur introuvable.' })
    }

    const admin = admins[0]
    const zones = admin.role === 'ZONE_MANAGER'
      ? await query<{ country: string; city: string | null }>(
          'SELECT country, city FROM admin_zone_assignments WHERE admin_id = $1 ORDER BY country, city',
          [admin.id]
        )
      : []

    return res.json({
      success: true,
      authenticated: true,
      admin: {
        id: admin.id,
        name: admin.name,
        firstName: admin.first_name || '',
        lastName: admin.last_name || '',
        email: admin.email,
        role: admin.role,
        avatarUrl: admin.avatar_url || '',
        zones,
      },
    })
  } catch (error) {
    console.error('Erreur API Auth Me :', error)
    return res.status(500).json({ authenticated: false, message: 'Erreur de chargement du compte.' })
  }
})

app.post('/api/auth/logout', async (req, res) => {
  const token = getSessionToken(req)

  try {
    if (token) {
      await query('DELETE FROM sessions WHERE token = $1', [token])
    }

    return res
      .clearCookie(SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS)
      .json({ success: true, message: 'Déconnexion effectuée avec succès.' })
  } catch (error) {
    console.error('Erreur API Logout :', error)
    return res
      .clearCookie(SESSION_COOKIE_NAME, SESSION_COOKIE_OPTIONS)
      .status(503)
      .json({ success: false, message: 'Session locale fermée, mais la révocation serveur a échoué.' })
  }
})

// ----------------------------------------------------
// ROUTES ANALYTIQUES & MÉTIER (BI 360)
// ----------------------------------------------------

// Dashboard Analytics
app.get('/api/analytics/dashboard', requireAuth, async (req, res) => {
  try {
    const storeIds = await getAccessibleStoreIds(res.locals.admin)
    const storeParameters = storeIds === null ? [] : [storeIds]

    const [storesCount] = await query<{ count: string }>(
      `SELECT COUNT(*) FROM stores WHERE is_active = true${storeIds === null ? '' : ' AND id = ANY($1::int[])'}`,
      storeParameters
    )
    const [productsCount] = await query<{ count: string }>('SELECT COUNT(*) FROM products WHERE is_active = true')
    const [customersCount] = await query<{ count: string }>('SELECT COUNT(*) FROM customers')
    const orderScope = storeIds === null
      ? ' WHERE status = $1'
      : ' WHERE status = $1 AND store_id = ANY($2::int[])'
    const orderParameters: Array<string | number[]> = storeIds === null ? ['COMPLETED'] : ['COMPLETED', storeIds]
    const [ordersSummary] = await query<{ count: string; total_eur: string }>(
      `SELECT COUNT(*) as count, COALESCE(SUM(total_eur), 0) as total_eur FROM orders${orderScope}`,
      orderParameters
    )
    const returnsScope = storeIds === null
      ? ''
      : ' WHERE EXISTS (SELECT 1 FROM orders o WHERE o.id = rr.order_id AND o.store_id = ANY($1::int[]))'
    const [returnsSummary] = await query<{ count: string; total_eur: string }>(
      `SELECT COUNT(*) as count, COALESCE(SUM(rr.amount_eur), 0) as total_eur FROM returns_refunds rr${returnsScope}`,
      storeParameters
    )

    const salesByCountry = await query(`
      SELECT s.country, COUNT(o.id) as orders_count, COALESCE(SUM(o.total_eur), 0) as total_eur
      FROM stores s
      LEFT JOIN orders o ON s.id = o.store_id AND o.status = 'COMPLETED'
      ${storeIds === null ? '' : 'WHERE s.id = ANY($1::int[])'}
      GROUP BY s.country ORDER BY total_eur DESC
    `, storeParameters)

    const salesByStore = await query(`
      SELECT s.name, s.city, s.country, s.currency, COALESCE(SUM(o.total_eur), 0) as total_eur
      FROM stores s
      LEFT JOIN orders o ON s.id = o.store_id AND o.status = 'COMPLETED'
      ${storeIds === null ? '' : 'WHERE s.id = ANY($1::int[])'}
      GROUP BY s.id, s.name, s.city, s.country, s.currency ORDER BY total_eur DESC
    `, storeParameters)

    const salesByFamily = await query(`
      SELECT pf.name as family_name, pf.color, COUNT(p.id) as total_items, COALESCE(SUM(p.stock_quantity), 0) as total_stock
      FROM product_families pf
      LEFT JOIN products p ON pf.id = p.family_id
      GROUP BY pf.id, pf.name, pf.color ORDER BY total_stock DESC
    `)

    const lowStockAlerts = await query(`
      SELECT sku, name, stock_quantity, safety_stock FROM products
      WHERE stock_quantity <= safety_stock * 2 ORDER BY stock_quantity ASC LIMIT 5
    `)

    return res.json({
      success: true,
      kpis: {
        stores: parseInt(storesCount?.count || '0', 10),
        products: parseInt(productsCount?.count || '0', 10),
        customers: parseInt(customersCount?.count || '0', 10),
        orders: parseInt(ordersSummary?.count || '0', 10),
        revenueEur: parseFloat(ordersSummary?.total_eur || '0'),
        refundsEur: parseFloat(returnsSummary?.total_eur || '0'),
      },
      salesByCountry,
      salesByStore,
      salesByFamily,
      lowStockAlerts,
    })
  } catch (error) {
    console.error('Erreur analytics backend:', error)
    return res.status(500).json({ success: false, message: 'Erreur analytics dashboard.' })
  }
})

// Stores
app.get('/api/stores', requireAuth, async (req, res) => {
  try {
    const storeIds = await getAccessibleStoreIds(res.locals.admin)
    const stores = storeIds === null
      ? await query('SELECT * FROM stores ORDER BY country, city ASC')
      : await query('SELECT * FROM stores WHERE id = ANY($1::int[]) ORDER BY country, city ASC', [storeIds])
    return res.json({ success: true, stores })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur stores.' })
  }
})

// Products
app.get('/api/products', requireAuth, async (req, res) => {
  try {
    const products = await query(`
      SELECT p.*, pf.name as family_name, pf.color as family_color
      FROM products p
      LEFT JOIN product_families pf ON p.family_id = pf.id
      ORDER BY p.id ASC
    `)
    return res.json({ success: true, products })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur products.' })
  }
})

app.listen(PORT, () => {
  console.log(`[Atlas Retail 360 Backend] Serveur démarré avec succès sur le port ${PORT}`)
  console.log(`[Architecture] Connecté à la base PostgreSQL : Altas_Retail`)
})
