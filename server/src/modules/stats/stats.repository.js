import { query } from '../../config/db.js';

export const statsRepository = {
  async getDashboardStats() {
    const [orderAgg] = await query(`
      SELECT
        COUNT(*) AS total_orders,
        COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN total_amount ELSE 0 END), 0) AS total_revenue,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) AS completed_revenue,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_orders
      FROM orders
    `);

    const [productAgg] = await query('SELECT COUNT(*) AS total_products FROM products WHERE is_active = 1');
    const [customerAgg] = await query("SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'");
    const [lowStockAgg] = await query('SELECT COUNT(*) AS low_stock_count FROM product_variants WHERE is_active = 1 AND stock <= 5');

    const revenueByDay = await query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day,
             COUNT(*) AS order_count,
             COALESCE(SUM(CASE WHEN status <> 'cancelled' THEN total_amount ELSE 0 END), 0) AS revenue
      FROM orders
      WHERE created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 14 DAY)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
      ORDER BY day ASC
    `);

    const ordersByStatus = await query(`
      SELECT status, COUNT(*) AS count, COALESCE(SUM(total_amount), 0) AS amount
      FROM orders
      GROUP BY status
    `);

    const topProducts = await query(`
      SELECT p.id, p.name, p.thumbnail_url,
             SUM(oi.quantity) AS sold_quantity,
             SUM(oi.line_total) AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      JOIN product_variants pv ON pv.id = oi.variant_id
      JOIN products p ON p.id = pv.product_id
      WHERE o.status <> 'cancelled'
      GROUP BY p.id, p.name, p.thumbnail_url
      ORDER BY sold_quantity DESC, revenue DESC
      LIMIT 5
    `);

    const lowStockVariants = await query(`
      SELECT pv.id, pv.product_id, pv.sku, pv.size, pv.color, pv.stock, p.name AS product_name
      FROM product_variants pv
      JOIN products p ON p.id = pv.product_id
      WHERE pv.is_active = 1 AND p.is_active = 1 AND pv.stock <= 5
      ORDER BY pv.stock ASC, pv.id ASC
      LIMIT 8
    `);

    return {
      summary: {
        total_orders: Number(orderAgg.total_orders || 0),
        total_revenue: Number(orderAgg.total_revenue || 0),
        completed_revenue: Number(orderAgg.completed_revenue || 0),
        pending_orders: Number(orderAgg.pending_orders || 0),
        total_products: Number(productAgg.total_products || 0),
        total_customers: Number(customerAgg.total_customers || 0),
        low_stock_count: Number(lowStockAgg.low_stock_count || 0),
      },
      revenue_by_day: revenueByDay.map((r) => ({
        day: r.day,
        order_count: Number(r.order_count),
        revenue: Number(r.revenue),
      })),
      orders_by_status: ordersByStatus.map((r) => ({
        status: r.status,
        count: Number(r.count),
        amount: Number(r.amount),
      })),
      top_products: topProducts.map((r) => ({
        ...r,
        sold_quantity: Number(r.sold_quantity),
        revenue: Number(r.revenue),
      })),
      low_stock_variants: lowStockVariants.map((r) => ({
        ...r,
        stock: Number(r.stock),
      })),
    };
  },
};
