import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { verifyPassword, hashOtp, generateOtp } from '@/lib/auth'
import { sendOtpEmail } from '@/lib/mailer'

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1'
    const userAgent = request.headers.get('user-agent') || 'Unknown'

    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email et mot de passe requis.' },
        { status: 400 }
      )
    }

    const trimmedEmail = email.trim().toLowerCase()

    // 1. Recherche de l'administrateur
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
      return NextResponse.json(
        { success: false, message: 'Identifiants invalides ou compte non autorisé.' },
        { status: 401 }
      )
    }

    const admin = admins[0]

    // 2. Vérification du mot de passe
    const isValid = await verifyPassword(password, admin.password_hash)
    if (!isValid) {
      await query(
        'INSERT INTO login_attempts (email, ip_address, user_agent, is_successful, failure_reason) VALUES ($1, $2, $3, false, $4)',
        [trimmedEmail, ip, userAgent, 'Mot de passe incorrect']
      )
      return NextResponse.json(
        { success: false, message: 'Identifiants invalides ou compte non autorisé.' },
        { status: 401 }
      )
    }

    // 3. Génération du code OTP 2FA (6 chiffres) valable 1 min 30 s (90 secondes)
    const otpCode = generateOtp()
    const otpHash = await hashOtp(otpCode)
    const expiresAt = new Date(Date.now() + 90 * 1000)

    await query(
      'UPDATE otp_verifications SET is_used = true WHERE admin_id = $1 AND is_used = false',
      [admin.id]
    )

    await query(
      'INSERT INTO otp_verifications (admin_id, email, otp_hash, expires_at) VALUES ($1, $2, $3, $4)',
      [admin.id, admin.email, otpHash, expiresAt]
    )

    // 4. Envoi par mail (SMTP Gmail)
    await sendOtpEmail(admin.email, admin.name, otpCode)

    await query(
      'INSERT INTO login_attempts (email, ip_address, user_agent, is_successful, failure_reason) VALUES ($1, $2, $3, true, $4)',
      [trimmedEmail, ip, userAgent, 'Étape 1 validée - OTP envoyé']
    )

    return NextResponse.json({
      success: true,
      requiresOtp: true,
      message: 'Code de vérification envoyé à votre adresse email.',
      email: admin.email,
    })
  } catch (error: any) {
    console.error('Erreur API Login :', error)

    // Message précis si PostgreSQL n'est pas encore démarré par l'administrateur
    const errorCode = error?.code || ''
    const errorMsg = error?.message || ''
    if (
      errorCode === 'ECONNREFUSED' ||
      errorMsg.includes('Connection refused') ||
      errorMsg.includes('connect ECONNREFUSED')
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'La base de données PostgreSQL est arrêtée. Veuillez lancer PostgreSQL (ou exécuter lancer_base_de_donne.bat) pour pouvoir vous connecter.',
        },
        { status: 503 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Erreur interne lors de la connexion.' },
      { status: 500 }
    )
  }
}
