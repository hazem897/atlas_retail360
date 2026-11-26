import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const stores = await query('SELECT * FROM stores ORDER BY country, city ASC')
    return NextResponse.json({ success: true, stores })
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Erreur magasins' }, { status: 500 })
  }
}
