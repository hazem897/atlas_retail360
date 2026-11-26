import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { query } from '@/lib/db'
import { sendPasswordResetEmail } from '@/lib/mailer'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ success: false, message: 'Adresse email requise.' }, { status: 400 })
    }

    const trimmedEmail = email.trim().toLowerCase()

    // 1. Recherche de l'administrateur
    const admins = await query<{ id: number; name: string; email: string; is_active: boolean }>(
      'SELECT id, name, email, is_active FROM admins WHERE LOWER(email) = $1',
      [trimmedEmail]
    )

    if (admins.length === 0 || !admins[0].is_active) {
      // Pour des raisons de sécurité, réponse générique ou message clair
      return NextResponse.json({
        success: true,
        message: 'Si cette adresse email existe, un lien de réinitialisation sécurisé vient de lui être envoyé.',
      })
    }

    const admin = admins[0]

    // 2. Générer un token unique cryptographique
    const token = crypto.randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000) // Valable 15 minutes

    // Invalider les anciens tokens non utilisés
    await query('UPDATE password_reset_tokens SET is_used = true WHERE admin_id = $1 AND is_used = false', [
      admin.id,
    ])

    // Enregistrer le nouveau token
    await query(
      'INSERT INTO password_reset_tokens (admin_id, email, token, expires_at) VALUES ($1, $2, $3, $4)',
      [admin.id, admin.email, token, expiresAt]
    )

    // 3. Construire le lien sécurisé
    const origin = request.headers.get('origin') || process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const resetUrl = `${origin}/reset-password?token=${token}`

    // 4. Envoyer l'email via Gmail
    await sendPasswordResetEmail(admin.email, admin.name, resetUrl)

    // Log d'audit
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        admin.id,
        'REQUEST_PASSWORD_RESET',
        'AUTH',
        admin.id.toString(),
        JSON.stringify({ email: admin.email }),
        request.headers.get('x-forwarded-for') || '127.0.0.1',
      ]
    )

    return NextResponse.json({
      success: true,
      message: 'Un lien de réinitialisation a été envoyé à votre adresse email.',
    })
  } catch (error) {
    console.error('Erreur forgot-password API:', error)
    return NextResponse.json({ success: false, message: 'Erreur interne lors de la demande.' }, { status: 500 })
  }
}
