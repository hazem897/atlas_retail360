import { pool, query } from '../lib/db.js'
import { hashPassword } from '../lib/auth.js'

async function seedAdmins() {
  const hazemPassword = process.env.ADMIN_HAZEM_PASSWORD
  const mahaPassword = process.env.ADMIN_MAHA_PASSWORD

  if (!hazemPassword || !mahaPassword) {
    throw new Error('ADMIN_HAZEM_PASSWORD et ADMIN_MAHA_PASSWORD doivent être définis dans backend/.env.')
  }

  const admins = [
    {
      name: 'Hazem',
      email: 'hazemhazem9089@gmail.com',
      password: hazemPassword,
      role: 'SUPER_ADMIN',
    },
    {
      name: 'Maha',
      email: 'mahakhammessi7@gmail.com',
      password: mahaPassword,
      role: 'SUPER_ADMIN',
    },
  ]

  try {
    for (const admin of admins) {
      const passwordHash = await hashPassword(admin.password)
      const existing = await query<{ id: number }>('SELECT id FROM admins WHERE email = $1', [admin.email])

      if (existing.length > 0) {
        await query(
          'UPDATE admins SET password_hash = $1, name = $2, updated_at = CURRENT_TIMESTAMP WHERE email = $3',
          [passwordHash, admin.name, admin.email]
        )
        console.log(`[OK] Administrateur mis à jour : ${admin.name}`)
      } else {
        await query(
          'INSERT INTO admins (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
          [admin.name, admin.email, passwordHash, admin.role]
        )
        console.log(`[OK] Administrateur créé : ${admin.name}`)
      }
    }
  } finally {
    await pool.end()
  }
}

seedAdmins().catch((error: unknown) => {
  console.error('Erreur lors du seed des administrateurs :', error)
  process.exitCode = 1
})
