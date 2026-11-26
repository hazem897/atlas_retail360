import { NextResponse } from 'next/server'
import { query } from '@/lib/db'

export async function GET() {
  try {
    // 1. Indicateurs Globaux KPIs
    const [storesCount] = await query<{ count: string }>('SELECT COUNT(*) FROM stores WHERE is_active = true')
    const [productsCount] = await query<{ count: string }>('SELECT COUNT(*) FROM products WHERE is_active = true')
    const [customersCount] = await query<{ count: string }>('SELECT COUNT(*) FROM customers')
    const [ordersSummary] = await query<{ count: string; total_eur: string }>(
      'SELECT COUNT(*) as count, COALESCE(SUM(total_eur), 0) as total_eur FROM orders WHERE status = $1',
      ['COMPLETED']
    )
    const [returnsSummary] = await query<{ count: string; total_eur: string }>(
      'SELECT COUNT(*) as count, COALESCE(SUM(amount_eur), 0) as total_eur FROM returns_refunds'
    )

    // 2. Performance par Pays (Consolidé EUR)
    const salesByCountry = await query<{ country: string; orders_count: string; total_eur: string }>(`
      SELECT 
        s.country, 
        COUNT(o.id) as orders_count, 
        COALESCE(SUM(o.total_eur), 0) as total_eur
      FROM stores s
      LEFT JOIN orders o ON s.id = o.store_id AND o.status = 'COMPLETED'
      GROUP BY s.country
      ORDER BY total_eur DESC
    `)

    // 3. Performance par Magasin (Top Stores)
    const salesByStore = await query<{ name: string; city: string; country: string; currency: string; total_eur: string }>(`
      SELECT 
        s.name, 
        s.city, 
        s.country, 
        s.currency,
        COALESCE(SUM(o.total_eur), 0) as total_eur
      FROM stores s
      LEFT JOIN orders o ON s.id = o.store_id AND o.status = 'COMPLETED'
      GROUP BY s.id, s.name, s.city, s.country, s.currency
      ORDER BY total_eur DESC
    `)

    // 4. Répartition par Famille de Produits
    const salesByFamily = await query<{ family_name: string; color: string; total_items: string; total_stock: string }>(`
      SELECT 
        pf.name as family_name, 
        pf.color, 
        COUNT(p.id) as total_items, 
        COALESCE(SUM(p.stock_quantity), 0) as total_stock
      FROM product_families pf
      LEFT JOIN products p ON pf.id = p.family_id
      GROUP BY pf.id, pf.name, pf.color
      ORDER BY total_stock DESC
    `)

    // 5. Alertes Stock & Ruptures
    const lowStockAlerts = await query<{ sku: string; name: string; stock_quantity: number; safety_stock: number }>(`
      SELECT sku, name, stock_quantity, safety_stock
      FROM products
      WHERE stock_quantity <= safety_stock * 2
      ORDER BY stock_quantity ASC
      LIMIT 5
    `)

    return NextResponse.json({
      success: true,
      kpis: {
        stores: parseInt(storesCount?.count || '0', 10),
        products: parseInt(productsCount?.count || '0', 10),
        customers: parseInt(customersCount?.count || '0', 10),
        orders: parseInt(ordersSummary?.count || '0', 10),
        revenueEur: parseFloat(ordersSummary?.total_eur || '0'),
        refundsEur: parseFloat(returnsSummary?.total_eur || '0'),
      },
      salesByCountry,
      salesByStore,
      salesByFamily,
      lowStockAlerts,
    })
  } catch (error) {
    console.error('Erreur API Analytics Dashboard :', error)
    return NextResponse.json({ success: false, message: 'Erreur lors du chargement des analyses.' }, { status: 500 })
  }
}
