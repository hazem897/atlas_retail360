import { Pool } from 'pg'

const globalForDb = globalThis as unknown as {
  pgPool: Pool | undefined
}

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString:
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5432/Altas_Retail',
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  })

if (process.env.NODE_ENV !== 'production') {
  globalForDb.pgPool = pool
}

export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<T[]> {
  const start = Date.now()
  const res = await pool.query(text, params)
  const duration = Date.now() - start
  if (process.env.NODE_ENV === 'development') {
    console.log('[PG Query]', { text: text.substring(0, 80), duration, rows: res.rowCount })
  }
  return res.rows
}
