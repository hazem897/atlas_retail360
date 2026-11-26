import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { query } from './lib/db.js'
import {
  verifyPassword,
  hashOtp,
  verifyOtpHash,
  generateOtp,
  signSessionToken,
  verifySessionToken,
} from './lib/auth.js'
import { sendOtpEmail } from './lib/mailer.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middlewares
app.use(
  cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  })
)
app.use(express.json())

// Middleware d'authentification pour les routes protégées
const requireAuth = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null

  if (!token) {
    return res.status(401).json({ success: false, message: 'Jeton d\'authentification manquant.' })
  }

  const user = verifySessionToken(token)
  if (!user) {
    return res.status(401).json({ success: false, message: 'Jeton invalide ou session expirée.' })
  }

  req.user = user
  next()
}

// ----------------------------------------------------
// ROUTES D'AUTHENTIFICATION & 2FA
// ----------------------------------------------------

// 1. Login (Étape 1)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const ip = req.ip || '127.0.0.1'
    const userAgent = req.headers['user-agent'] || 'Unknown'

    if (!email || !password) {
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
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

    await query('UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false', [admin.id])
    await query('INSERT INTO otp_verifications (admin_id, email, otp_hash, expires_at) VALUES ($1, $2, $3, $4)', [
      admin.id,
      admin.email,
      otpHash,
      expiresAt,
    ])

    await sendOtpEmail(admin.email, admin.name, otpCode)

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
    return res.status(500).json({ success: false, message: 'Erreur interne serveur.' })
  }
})

// 2. Verify OTP (Étape 2)
app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body
    const ip = req.ip || '127.0.0.1'
    const userAgent = req.headers['user-agent'] || 'Unknown'

    if (!email || !otp) {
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

    return res.json({
      success: true,
      message: 'Authentification 2FA réussie.',
      token,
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
    if (!email) return res.status(400).json({ success: false, message: 'Email requis.' })

    const trimmedEmail = email.trim().toLowerCase()
    const admins = await query<{ id: number; name: string; email: string }>(
      'SELECT id, name, email FROM admins WHERE LOWER(email) = $1 AND is_active = true',
      [trimmedEmail]
    )

    if (admins.length > 0) {
      const admin = admins[0]
      const otpCode = generateOtp()
      const otpHash = await hashOtp(otpCode)
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

      await query('UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false', [admin.id])
      await query('INSERT INTO otp_verifications (admin_id, email, otp_hash, expires_at) VALUES ($1, $2, $3, $4)', [
        admin.id,
        admin.email,
        otpHash,
        expiresAt,
      ])
      await sendOtpEmail(admin.email, admin.name, otpCode)
    }

    return res.json({ success: true, message: 'Un nouveau code OTP a été envoyé si l\'adresse est enregistrée.' })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur lors du renvoi.' })
  }
})

// 4. Me
app.get('/api/auth/me', requireAuth, (req: any, res) => {
  return res.json({ success: true, admin: req.user })
})

// ----------------------------------------------------
// ROUTES ANALYTIQUES & MÉTIER (BI 360)
// ----------------------------------------------------

// Dashboard Analytics
app.get('/api/analytics/dashboard', async (req, res) => {
  try {
    const [storesCount] = await query<{ count: string }>('SELECT COUNT(*) FROM stores WHERE is_active = true')
    const [productsCount] = await query<{ count: string }>('SELECT COUNT(*) FROM products WHERE is_active = true')
    const [customersCount] = await query<{ count: string }>('SELECT COUNT(*) FROM customers')
    const [ordersSummary] = await query<{ count: string; total_eur: string }>(
      'SELECT COUNT(*) as count, COALESCE(SUM(total_eur), 0) as total_eur FROM orders WHERE status = $1',
      ['COMPLETED']
    )
    const [returnsSummary] = await query<{ count: string; total_eur: string }>(
      'SELECT COUNT(*) as count, COALESCE(SUM(amount_eur), 0) as total_eur FROM returns_refunds'
    )

    const salesByCountry = await query(`
      SELECT s.country, COUNT(o.id) as orders_count, COALESCE(SUM(o.total_eur), 0) as total_eur
      FROM stores s
      LEFT JOIN orders o ON s.id = o.store_id AND o.status = 'COMPLETED'
      GROUP BY s.country ORDER BY total_eur DESC
    `)

    const salesByStore = await query(`
      SELECT s.name, s.city, s.country, s.currency, COALESCE(SUM(o.total_eur), 0) as total_eur
      FROM stores s
      LEFT JOIN orders o ON s.id = o.store_id AND o.status = 'COMPLETED'
      GROUP BY s.id, s.name, s.city, s.country, s.currency ORDER BY total_eur DESC
    `)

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
app.get('/api/stores', async (req, res) => {
  try {
    const stores = await query('SELECT * FROM stores ORDER BY country, city ASC')
    return res.json({ success: true, stores })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur stores.' })
  }
})

// Products
app.get('/api/products', async (req, res) => {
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

// Audit
app.get('/api/admin/audit', async (req, res) => {
  try {
    const attempts = await query(
      'SELECT id, email, ip_address, is_successful, failure_reason, attempted_at FROM login_attempts ORDER BY attempted_at DESC LIMIT 20'
    )
    const audits = await query(`
      SELECT al.id, al.action, al.entity, al.details, al.created_at, ad.name as admin_name
      FROM audit_logs al
      LEFT JOIN admins ad ON al.admin_id = ad.id
      ORDER BY al.created_at DESC LIMIT 20
    `)
    return res.json({ success: true, attempts, audits })
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Erreur audit.' })
  }
})

app.listen(PORT, () => {
  console.log(`[Atlas Retail 360 Backend] Serveur démarré avec succès sur le port ${PORT}`)
  console.log(`[Architecture] Connecté à la base PostgreSQL : Altas_Retail`)
})
