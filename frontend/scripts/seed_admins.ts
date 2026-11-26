import { pool, query } from '../src/lib/db'
import { hashPassword } from '../src/lib/auth'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../.env') })

async function seedAdmins() {
  console.log('--- Initialisation sécurisée des comptes Administrateurs Atlas Retail 360 ---')
  
  const hazemPassword = process.env.ADMIN_HAZEM_PASSWORD || 'AtlasHazem@2026!'
  const mahaPassword = process.env.ADMIN_MAHA_PASSWORD || 'AtlasMaha@2026!'

  const hazemHash = await hashPassword(hazemPassword)
  const mahaHash = await hashPassword(mahaPassword)

  const admins = [
    {
      name: 'Hazem',
      email: 'hazemhazem9089@gmail.com',
      hash: hazemHash,
      role: 'SUPER_ADMIN'
    },
    {
      name: 'Maha',
      email: 'mahakhammessi7@gmail.com',
      hash: mahaHash,
      role: 'SUPER_ADMIN'
    }
  ]

  for (const admin of admins) {
    const existing = await query<{ id: number }>('SELECT id FROM admins WHERE email = $1', [admin.email])
    if (existing.length > 0) {
      await query(
        'UPDATE admins SET password_hash = $1, name = $2, updated_at = CURRENT_TIMESTAMP WHERE email = $3',
        [admin.hash, admin.name, admin.email]
      )
      console.log(`[OK] Administrateur mis à jour : ${admin.name} (${admin.email})`)
    } else {
      await query(
        'INSERT INTO admins (name, email, password_hash, role) VALUES ($1, $2, $3, $4)',
        [admin.name, admin.email, admin.hash, admin.role]
      )
      console.log(`[OK] Administrateur créé : ${admin.name} (${admin.email})`)
    }
  }

  console.log('--- Comptes Administrateurs configurés avec succès ! ---')
  await pool.end()
}

seedAdmins().catch((err) => {
  console.error('Erreur lors du seed des admins :', err)
  process.exit(1)
})
