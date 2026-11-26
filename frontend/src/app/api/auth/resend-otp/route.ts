import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { hashOtp, generateOtp } from '@/lib/auth'
import { sendOtpEmail } from '@/lib/mailer'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()
    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email requis.' },
        { status: 400 }
      )
    }

    const trimmedEmail = email.trim().toLowerCase()
    const admins = await query<{
      id: number
      name: string
      email: string
    }>('SELECT id, name, email FROM admins WHERE LOWER(email) = $1 AND is_active = true', [trimmedEmail])

    if (admins.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'Si cette adresse est enregistrée, un nouveau code a été envoyé.',
      })
    }

    const admin = admins[0]

    // Limiter la fréquence de renvoi (au moins 30 secondes depuis le dernier)
    const recentOtps = await query<{ created_at: Date }>(
      'SELECT created_at FROM otp_verifications WHERE admin_id = $1 ORDER BY id DESC LIMIT 1',
      [admin.id]
    )

    if (recentOtps.length > 0) {
      const elapsedSeconds = (Date.now() - new Date(recentOtps[0].created_at).getTime()) / 1000
      if (elapsedSeconds < 30) {
        return NextResponse.json(
          {
            success: false,
            message: `Veuillez patienter encore ${Math.ceil(30 - elapsedSeconds)} secondes avant de redemander un code.`,
          },
          { status: 429 }
        )
      }
    }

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

    await sendOtpEmail(admin.email, admin.name, otpCode)

    return NextResponse.json({
      success: true,
      message: 'Un nouveau code de vérification a été envoyé à votre adresse email.',
    })
  } catch (error) {
    console.error('Erreur API Resend OTP :', error)
    return NextResponse.json(
      { success: false, message: 'Erreur interne lors du renvoi du code.' },
      { status: 500 }
    )
  }
}
