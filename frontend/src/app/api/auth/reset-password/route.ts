import { NextResponse } from 'next/server'
import { query } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { token, newPassword } = await request.json()

    if (!token || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Le jeton de sécurité et le nouveau mot de passe sont requis.' },
        { status: 400 }
      )
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Le mot de passe doit comporter au moins 8 caractères.' },
        { status: 400 }
      )
    }

    // 1. Vérifier la validité du token
    const tokenRecords = await query<{
      id: number
      admin_id: number
      email: string
      expires_at: Date
      is_used: boolean
    }>('SELECT id, admin_id, email, expires_at, is_used FROM password_reset_tokens WHERE token = $1', [
      token,
    ])

    if (tokenRecords.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Ce lien de réinitialisation est invalide ou a expiré.' },
        { status: 400 }
      )
    }

    const record = tokenRecords[0]

    if (record.is_used) {
      return NextResponse.json(
        { success: false, message: 'Ce lien a déjà été utilisé.' },
        { status: 400 }
      )
    }

    if (new Date() > new Date(record.expires_at)) {
      return NextResponse.json(
        { success: false, message: 'Ce lien de réinitialisation a expiré (validité 15 minutes).' },
        { status: 400 }
      )
    }

    // 2. Hasher le nouveau mot de passe
    const newHash = await hashPassword(newPassword)

    // 3. Mettre à jour l'admin et marquer le token comme utilisé
    await query(
      'UPDATE admins SET password_hash = $1, password_changed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [newHash, record.admin_id]
    )

    await query('UPDATE password_reset_tokens SET is_used = true WHERE id = $1', [record.id])

    // Invalider les sessions existantes pour forcer une reconnexion
    await query('DELETE FROM sessions WHERE admin_id = $1', [record.admin_id])

    // Audit log
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        record.admin_id,
        'RESET_PASSWORD_SUCCESS',
        'AUTH',
        record.admin_id.toString(),
        JSON.stringify({ method: 'EMAIL_RESET_LINK' }),
        request.headers.get('x-forwarded-for') || '127.0.0.1',
      ]
    )

    return NextResponse.json({
      success: true,
      message: 'Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter.',
    })
  } catch (error) {
    console.error('Erreur reset-password API:', error)
    return NextResponse.json({ success: false, message: 'Erreur lors de la réinitialisation.' }, { status: 500 })
  }
}
