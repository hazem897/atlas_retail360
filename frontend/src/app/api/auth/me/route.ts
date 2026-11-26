import { NextResponse } from 'next/server'
import { getCurrentAdmin } from '@/lib/auth'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const sessionAdmin = await getCurrentAdmin()
    if (!sessionAdmin) {
      return NextResponse.json({ authenticated: false }, { status: 401 })
    }

    // Récupérer les informations fraîches et l'avatar depuis PostgreSQL
    const admins = await query(
      'SELECT id, name, first_name, last_name, email, role, avatar_url FROM admins WHERE id = $1',
      [sessionAdmin.id]
    )

    if (admins.length === 0) {
      return NextResponse.json({ authenticated: false }, { status: 404 })
    }

    const admin = admins[0]

    return NextResponse.json({
      authenticated: true,
      admin: {
        id: admin.id,
        name: admin.name,
        firstName: admin.first_name || '',
        lastName: admin.last_name || '',
        email: admin.email,
        role: admin.role,
        avatarUrl: admin.avatar_url || '',
      },
    })
  } catch (error) {
    return NextResponse.json({ authenticated: false }, { status: 500 })
  }
}
