import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { verifyOtpHash, signSessionToken } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { email, otp } = await request.json()
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1'
    const userAgent = request.headers.get('user-agent') || 'Unknown'

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, message: 'Email et code OTP requis.' },
        { status: 400 }
      )
    }

    const trimmedEmail = email.trim().toLowerCase()
    const trimmedOtp = otp.trim()

    // 1. Récupérer l'administrateur
    const admins = await query<{
      id: number
      name: string
      email: string
      role: string
    }>('SELECT id, name, email, role FROM admins WHERE LOWER(email) = $1 AND is_active = true', [trimmedEmail])

    if (admins.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Code de vérification invalide ou expiré.' },
        { status: 400 }
      )
    }

    const admin = admins[0]

    // 2. Récupérer le dernier OTP actif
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
      return NextResponse.json(
        { success: false, message: 'Aucun code de vérification en attente ou code déjà utilisé.' },
        { status: 400 }
      )
    }

    const otpRecord = otps[0]

    // Vérifier tentatives max
    if (otpRecord.attempts >= otpRecord.max_attempts) {
      await query('UPDATE otp_verifications SET is_used = true WHERE id = $1', [otpRecord.id])
      return NextResponse.json(
        { success: false, message: 'Nombre maximal de tentatives dépassé. Veuillez demander un nouveau code.' },
        { status: 400 }
      )
    }

    // Vérifier expiration
    if (new Date() > new Date(otpRecord.expires_at)) {
      await query('UPDATE otp_verifications SET is_used = true WHERE id = $1', [otpRecord.id])
      return NextResponse.json(
        { success: false, message: 'Ce code a expiré (validité 1 minute 30 secondes). Veuillez demander un nouveau code.' },
        { status: 400 }
      )
    }

    // Incrémenter les tentatives
    await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [otpRecord.id])

    // Vérifier le hash OTP
    const isOtpValid = await verifyOtpHash(trimmedOtp, otpRecord.otp_hash)
    if (!isOtpValid) {
      return NextResponse.json(
        { success: false, message: 'Code OTP incorrect.' },
        { status: 400 }
      )
    }

    // Marquer l'OTP comme utilisé
    await query('UPDATE otp_verifications SET is_used = true WHERE id = $1', [otpRecord.id])

    // 3. Générer le JWT et la session
    const sessionUser = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    }
    const token = signSessionToken(sessionUser)
    const sessionExpiresAt = new Date(Date.now() + 8 * 3600 * 1000) // 8 heures

    // Sauvegarder la session en base
    await query(
      'INSERT INTO sessions (admin_id, token, user_agent, ip_address, expires_at) VALUES ($1, $2, $3, $4, $5)',
      [admin.id, token, userAgent, ip, sessionExpiresAt]
    )

    // Audit log
    await query(
      'INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address) VALUES ($1, $2, $3, $4, $5, $6)',
      [admin.id, 'LOGIN_SUCCESS', 'AUTH', admin.id.toString(), JSON.stringify({ method: '2FA_OTP' }), ip]
    )

    const response = NextResponse.json({
      success: true,
      message: 'Authentification 2FA réussie.',
      user: sessionUser,
    })

    // Cookie de SESSION pur (détruit dès que l'utilisateur quitte le site / ferme le navigateur)
    response.cookies.set({
      name: process.env.SESSION_COOKIE_NAME || 'atlas_session',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Erreur API Verify OTP :', error)
    return NextResponse.json(
      { success: false, message: 'Erreur interne lors de la vérification.' },
      { status: 500 }
    )
  }
}
