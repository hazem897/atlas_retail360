import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    const attempts = await query(
      'SELECT id, email, ip_address, is_successful, failure_reason, attempted_at FROM login_attempts ORDER BY attempted_at DESC LIMIT 20'
    )
    const audits = await query(`
      SELECT 
        al.id, 
        al.action, 
        al.entity, 
        al.details, 
        al.created_at,
        ad.name as admin_name
      FROM audit_logs al
      LEFT JOIN admins ad ON al.admin_id = ad.id
      ORDER BY al.created_at DESC
      LIMIT 20
    `)

    return NextResponse.json({ success: true, attempts, audits })
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Erreur audit' }, { status: 500 })
  }
}
