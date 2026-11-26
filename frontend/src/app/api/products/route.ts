import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const products = await query(`
      SELECT 
        p.*,
        pf.name as family_name,
        pf.color as family_color
      FROM products p
      LEFT JOIN product_families pf ON p.family_id = pf.id
      ORDER BY p.id ASC
    `)
    return NextResponse.json({ success: true, products })
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Erreur catalogue produits' }, { status: 500 })
  }
}
