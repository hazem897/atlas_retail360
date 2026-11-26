import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getCurrentAdmin } from '@/lib/auth'
import { query } from '@/lib/db'

export async function POST() {
  try {
    const currentAdmin = await getCurrentAdmin()
    if (!currentAdmin) {
      return NextResponse.json({ success: false, message: 'Non authentifié' }, { status: 401 })
    }

    const cookieStore = await cookies()
    const currentToken = cookieStore.get(process.env.SESSION_COOKIE_NAME || 'atlas_session')?.value

    if (!currentToken) {
      return NextResponse.json({ success: false, message: 'Aucune session active trouvée.' }, { status: 400 })
    }

    // Révoquer toutes les sessions de cet administrateur SAUF la session courante
    const deleteResult = await query(
      'DELETE FROM sessions WHERE admin_id = $1 AND token != $2',
      [currentAdmin.id, currentToken]
    )

    // Audit log
    await query(
      `INSERT INTO audit_logs (admin_id, action, entity, entity_id, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        currentAdmin.id,
        'TERMINATE_OTHER_SESSIONS',
        'SESSIONS',
        currentAdmin.id.toString(),
        JSON.stringify({ revokedCount: deleteResult.length }),
        '127.0.0.1',
      ]
    )

    return NextResponse.json({
      success: true,
      message: 'Toutes les autres sessions ont été déconnectées avec succès.',
    })
  } catch (error) {
    console.error('Erreur revoke-sessions API:', error)
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la révocation des sessions.' },
      { status: 500 }
    )
  }
}
