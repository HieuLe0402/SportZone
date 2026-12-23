import { query, execute } from '../../config/db.js';

export const cartRepository = {
  async findByUserId(userId) {
    return query(
      `SELECT ci.id, ci.user_id, ci.variant_id, ci.quantity, ci.created_at, ci.updated_at,
              pv.sku, pv.size, pv.color, pv.price, pv.stock, pv.is_active AS variant_active,
              p.id AS product_id, p.name AS product_name, p.slug AS product_slug,
              p.thumbnail_url, p.is_active AS product_active,
              b.name AS brand_name, c.name AS category_name
       FROM cart_items ci
       JOIN product_variants pv ON pv.id = ci.variant_id
       JOIN products p ON p.id = pv.product_id
       JOIN brands b ON b.id = p.brand_id
       JOIN categories c ON c.id = p.category_id
       WHERE ci.user_id = ?
       ORDER BY ci.created_at DESC, ci.id DESC`,
      [userId],
    );
  },

  async findVariant(variantId) {
    const rows = await query(
      `SELECT pv.id, pv.product_id, pv.sku, pv.size, pv.color, pv.price, pv.stock, pv.is_active AS variant_active,
              p.name AS product_name, p.is_active AS product_active
       FROM product_variants pv
       JOIN products p ON p.id = pv.product_id
       WHERE pv.id = ?
       LIMIT 1`,
      [variantId],
    );
    return rows[0] ?? null;
  },

  async findCartRow(userId, variantId) {
    const rows = await query(
      'SELECT id, quantity FROM cart_items WHERE user_id = ? AND variant_id = ? LIMIT 1',
      [userId, variantId],
    );
    return rows[0] ?? null;
  },

  async upsert(userId, variantId, quantity) {
    await execute(
      `INSERT INTO cart_items (user_id, variant_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
      [userId, variantId, quantity],
    );
  },

  async updateQuantity(userId, variantId, quantity) {
    const result = await execute('UPDATE cart_items SET quantity = ? WHERE user_id = ? AND variant_id = ?', [
      quantity,
      userId,
      variantId,
    ]);
    return result.affectedRows > 0;
  },

  async removeItem(userId, variantId) {
    const result = await execute('DELETE FROM cart_items WHERE user_id = ? AND variant_id = ?', [userId, variantId]);
    return result.affectedRows > 0;
  },

  async clear(userId) {
    await execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
  },
};
