import { NextResponse } from 'next/server'
import { getCurrentAdmin, verifyPassword, hashPassword } from '@/lib/auth'
import { query } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const currentAdmin = await getCurrentAdmin()
    if (!currentAdmin) {
      return NextResponse.json({ success: false, message: 'Non authentifié' }, { status: 401 })
    }

    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { success: false, message: 'Le mot de passe actuel et le nouveau mot de passe sont requis.' },
        { status: 400 }
      )
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Le nouveau mot de passe doit comporter au moins 8 caractères.' },
        { status: 400 }
      )
    }

    // Récupérer le hash actuel
    const admins = await query<{ id: number; password_hash: string }>(
      'SELECT id, password_hash FROM admins WHERE id = $1',
      [currentAdmin.id]
    )

    if (admins.length === 0) {
      return NextResponse.json({ success: false, message: 'Administrateur introuvable.' }, { status: 404 })
    }

    const isValid = await verifyPassword(currentPassword, admins[0].password_hash)
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Le mot de passe actuel saisi est incorrect.' },
        { status: 400 }
      )
    }

    // Hasher le nouveau mot de passe (bcrypt salt 12)
    const newHash = await hashPassword(newPassword)

    await query(
      `UPDATE admins 
       SET password_hash = $1, password_changed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2`,
      [newHash, currentAdmin.id]
    )

    // Audit log
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'CHANGE_PASSWORD',
        'ADMIN',
        currentAdmin.id.toString(),
        JSON.stringify({ reason: 'User initiated password update' }),
        request.headers.get('x-forwarded-for') || '127.0.0.1',
      ]
    )

    return NextResponse.json({
      success: true,
      message: 'Votre mot de passe a été modifié avec succès.',
    })
  } catch (error) {
    console.error('Erreur change-password API:', error)
    return NextResponse.json(
      { success: false, message: 'Erreur interne lors de la modification du mot de passe.' },
      { status: 500 }
    )
  }
}
