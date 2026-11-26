import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCurrentAdmin, hashPassword, verifyPassword } from '@/lib/auth'
import { query } from '@/lib/db'

// Helper pour parser le User-Agent
function parseUserAgent(ua: string) {
  let browser = 'Navigateur Web'
  if (ua.includes('Edg/')) browser = 'Microsoft Edge'
  else if (ua.includes('Chrome/')) browser = 'Google Chrome'
  else if (ua.includes('Firefox/')) browser = 'Mozilla Firefox'
  else if (ua.includes('Safari/') && !ua.includes('Chrome')) browser = 'Apple Safari'

  let os = 'Système inconnu'
  if (ua.includes('Windows NT 10.0')) os = 'Windows 10 / 11'
  else if (ua.includes('Windows')) os = 'Windows'
  else if (ua.includes('Mac OS')) os = 'macOS'
  else if (ua.includes('Linux')) os = 'Linux'
  else if (ua.includes('Android')) os = 'Android'
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS'

  return { browser, os }
}

// GET: Récupérer le profil complet de l'administrateur
export async function GET() {
  try {
    const currentAdmin = await getCurrentAdmin()
    if (!currentAdmin) {
      return NextResponse.json({ success: false, message: 'Non authentifié' }, { status: 401 })
    }

    const cookieStore = await cookies()
    const currentToken = cookieStore.get(process.env.SESSION_COOKIE_NAME || 'atlas_session')?.value

    // 1. Infos Admin
    const admins = await query(
      `SELECT id, name, first_name, last_name, email, phone, role, avatar_url, is_active, 
              created_at, updated_at, password_changed_at, language, date_format, 
              email_notifications, security_alerts 
       FROM admins WHERE id = $1`,
      [currentAdmin.id]
    )

    if (admins.length === 0) {
      return NextResponse.json({ success: false, message: 'Administrateur introuvable' }, { status: 404 })
    }

    const admin = admins[0]

    // Permissions selon le rôle RBAC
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
      ZONE_MANAGER: [
        'Gestion des magasins de la zone assignée',
        'Suivi des stocks & commandes locales',
      ],
      MANAGER: ['Consultation des commandes & clients du magasin'],
    }

    const permissions = permissionsMap[admin.role] || permissionsMap['ADMIN']

    // 2. Sessions actives
    const rawSessions = await query(
      `SELECT id, token, user_agent, ip_address, expires_at, created_at, last_activity, location
       FROM sessions 
       WHERE admin_id = $1 AND expires_at > CURRENT_TIMESTAMP 
       ORDER BY last_activity DESC`,
      [currentAdmin.id]
    )

    const sessions = rawSessions.map((s: any) => {
      const { browser, os } = parseUserAgent(s.user_agent || '')
      return {
        id: s.id,
        isCurrent: s.token === currentToken,
        browser,
        os,
        ipAddress: s.ip_address || '127.0.0.1',
        location: s.location || 'Tunis, Tunisie',
        createdAt: s.created_at,
        lastActivity: s.last_activity || s.created_at,
      }
    })

    // 3. Historique réel (Connexions et Audits)
    const loginHistory = await query(
      `SELECT id, email, ip_address, user_agent, is_successful, failure_reason, attempted_at
       FROM login_attempts 
       WHERE LOWER(email) = LOWER($1) 
       ORDER BY attempted_at DESC 
       LIMIT 10`,
      [admin.email]
    )

    const auditHistory = await query(
      `SELECT id, action, entity, entity_id, details, ip_address, created_at
       FROM audit_logs 
       WHERE admin_id = $1 
       ORDER BY created_at DESC 
       LIMIT 10`,
      [admin.id]
    )

    return NextResponse.json({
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
        permissions,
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
      sessions,
      loginHistory: loginHistory.map((l: any) => {
        const { browser, os } = parseUserAgent(l.user_agent || '')
        return {
          id: l.id,
          ip: l.ip_address || '127.0.0.1',
          browser,
          os,
          isSuccessful: l.is_successful,
          failureReason: l.failure_reason,
          date: l.attempted_at,
        }
      }),
      auditHistory: auditHistory.map((a: any) => ({
        id: a.id,
        action: a.action,
        entity: a.entity,
        entityId: a.entity_id,
        details: a.details,
        ip: a.ip_address,
        date: a.created_at,
      })),
    })
  } catch (error) {
    console.error('Erreur profile API GET:', error)
    return NextResponse.json({ success: false, message: 'Erreur lors du chargement du profil.' }, { status: 500 })
  }
}

// PUT: Mise à jour des informations personnelles et préférences
export async function PUT(request: Request) {
  try {
    const currentAdmin = await getCurrentAdmin()
    if (!currentAdmin) {
      return NextResponse.json({ success: false, message: 'Non authentifié' }, { status: 401 })
    }

    const body = await request.json()
    const { firstName, lastName, phone, avatarUrl, preferences } = body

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

    // Audit log
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'UPDATE_PROFILE',
        'ADMIN',
        currentAdmin.id.toString(),
        JSON.stringify({ updatedFields: ['name', 'firstName', 'lastName', 'preferences'] }),
        request.headers.get('x-forwarded-for') || '127.0.0.1',
      ]
    )

    return NextResponse.json({ success: true, message: 'Profil mis à jour avec succès.' })
  } catch (error) {
    console.error('Erreur profile API PUT:', error)
    return NextResponse.json({ success: false, message: 'Erreur lors de la mise à jour.' }, { status: 500 })
  }
}
