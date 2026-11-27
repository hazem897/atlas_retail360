import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL doit être défini dans backend/.env.')
}

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
})

export async function query<T = any>(text: string, params?: any[]): Promise<T[]> {
  const start = Date.now()
  const res = await pool.query(text, params)
  const duration = Date.now() - start
  if (process.env.NODE_ENV === 'development') {
    console.log('[PG Query]', { text: text.substring(0, 80), duration, rows: res.rowCount })
  }
  return res.rows
}
