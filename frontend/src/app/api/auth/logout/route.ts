import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { query } from '@/lib/db'

export async function POST() {
  try {
    const cookieStore = await cookies()
    const sessionCookieName = process.env.SESSION_COOKIE_NAME || 'atlas_session'
    const token = cookieStore.get(sessionCookieName)?.value

    if (token) {
      await query('DELETE FROM sessions WHERE token = $1', [token])
    }

    const response = NextResponse.json({
      success: true,
      message: 'Déconnexion effectuée avec succès.',
    })

    response.cookies.delete(sessionCookieName)
    return response
  } catch (error) {
    console.error('Erreur API Logout :', error)
    return NextResponse.json(
      { success: false, message: 'Erreur interne lors de la déconnexion.' },
      { status: 500 }
    )
  }
}
