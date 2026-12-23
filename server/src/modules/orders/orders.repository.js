import crypto from 'node:crypto';
import { pool, query } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';

const SORT_MAP = {
  newest: 'o.created_at DESC, o.id DESC',
  oldest: 'o.created_at ASC, o.id ASC',
  total_desc: 'o.total_amount DESC, o.id DESC',
  total_asc: 'o.total_amount ASC, o.id ASC',
};

function generateOrderCode() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SP-${y}${m}${d}-${suffix}`;
}

export const ordersRepository = {
  async list({ userId = null, page, limit, search, status, sort }) {
    const where = [];
    const params = [];
    if (userId !== null) {
      where.push('o.user_id = ?');
      params.push(userId);
    }
    if (status) {
      where.push('o.status = ?');
      params.push(status);
    }
    if (search) {
      where.push('(o.order_code LIKE ? OR o.receiver_name LIKE ? OR o.receiver_phone LIKE ? OR u.email LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const orderBy = SORT_MAP[sort] || SORT_MAP.newest;

    const rows = await query(
      `SELECT o.id, o.order_code, o.user_id, o.receiver_name, o.receiver_phone, o.shipping_address,
              o.note, o.payment_method, o.status, o.total_amount, o.created_at, o.updated_at,
              u.name AS customer_name, u.email AS customer_email,
              COALESCE(SUM(oi.quantity), 0) AS total_quantity
       FROM orders o
       JOIN users u ON u.id = o.user_id
       LEFT JOIN order_items oi ON oi.order_id = o.id
       ${whereSql}
       GROUP BY o.id
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit],
    );
    const [{ total }] = await query(
      `SELECT COUNT(*) AS total FROM orders o JOIN users u ON u.id = o.user_id ${whereSql}`,
      params,
    );
    return { rows, total };
  },

  async findById(id) {
    const rows = await query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE o.id = ?
       LIMIT 1`,
      [id],
    );
    if (!rows[0]) return null;
    const items = await query(
      `SELECT oi.id, oi.order_id, oi.variant_id, oi.product_name_snapshot, oi.variant_label_snapshot,
              oi.unit_price, oi.quantity, oi.line_total,
              pv.sku, p.id AS product_id, p.thumbnail_url
       FROM order_items oi
       JOIN product_variants pv ON pv.id = oi.variant_id
       JOIN products p ON p.id = pv.product_id
       WHERE oi.order_id = ?
       ORDER BY oi.id ASC`,
      [id],
    );
    const status_logs = await query(
      `SELECT l.id, l.order_id, l.changed_by, l.from_status, l.to_status, l.note, l.created_at,
              u.name AS changed_by_name, u.role AS changed_by_role
       FROM order_status_logs l
       JOIN users u ON u.id = l.changed_by
       WHERE l.order_id = ?
       ORDER BY l.created_at ASC, l.id ASC`,
      [id],
    );
    return { ...rows[0], items, status_logs };
  },

  async findByIdempotency(userId, idempotencyKey) {
    if (!idempotencyKey) return null;
    const rows = await query('SELECT id FROM orders WHERE user_id = ? AND idempotency_key = ? LIMIT 1', [
      userId,
      idempotencyKey,
    ]);
    return rows[0]?.id ?? null;
  },

  async createWithTransaction(userId, input) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // 1. Chống tạo trùng đơn khi người dùng bấm đúp hoặc retry
      if (input.idempotency_key) {
        const [dup] = await conn.query(
          'SELECT id FROM orders WHERE user_id = ? AND idempotency_key = ? LIMIT 1 FOR UPDATE',
          [userId, input.idempotency_key],
        );
        if (dup.length > 0) {
          await conn.rollback();
          return { orderId: dup[0].id, duplicate: true };
        }
      }

      // 2. Lấy danh sách biến thể cần mua
      let rawItems = [];
      if (input.mode === 'cart') {
        const [cartRows] = await conn.query(
          'SELECT variant_id, quantity FROM cart_items WHERE user_id = ? ORDER BY variant_id ASC',
          [userId],
        );
        rawItems = cartRows;
      } else {
        const merged = new Map();
        for (const it of input.items || []) {
          merged.set(it.variant_id, (merged.get(it.variant_id) || 0) + it.quantity);
        }
        rawItems = [...merged.entries()].map(([variant_id, quantity]) => ({ variant_id, quantity }));
      }

      if (rawItems.length === 0) {
        throw new AppError(400, 'EMPTY_CART', 'Giỏ hàng đang trống, vui lòng chọn sản phẩm trước khi đặt hàng');
      }

      // 3. Khoá dòng biến thể theo thứ tự tăng dần để tránh deadlock
      const sortedIds = rawItems.map((it) => it.variant_id).sort((a, b) => a - b);
      const placeholders = sortedIds.map(() => '?').join(', ');
      const [variants] = await conn.query(
        `SELECT pv.id, pv.product_id, pv.sku, pv.size, pv.color, pv.price, pv.stock, pv.is_active AS variant_active,
                p.name AS product_name, p.is_active AS product_active
         FROM product_variants pv
         JOIN products p ON p.id = pv.product_id
         WHERE pv.id IN (${placeholders})
         ORDER BY pv.id ASC
         FOR UPDATE`,
        sortedIds,
      );

      const variantMap = new Map(variants.map((v) => [v.id, v]));
      let totalAmount = 0;
      const preparedItems = [];

      for (const reqItem of rawItems) {
        const v = variantMap.get(reqItem.variant_id);
        if (!v) {
          throw new AppError(404, 'VARIANT_NOT_FOUND', `Biến thể #${reqItem.variant_id} không tồn tại`);
        }
        if (!v.product_active || !v.variant_active) {
          throw new AppError(409, 'PRODUCT_UNAVAILABLE', `Sản phẩm "${v.product_name}" hiện đã ngừng kinh doanh`);
        }
        if (v.stock < reqItem.quantity) {
          throw new AppError(
            409,
            'INSUFFICIENT_STOCK',
            `Sản phẩm "${v.product_name}" (${v.size} - ${v.color}) chỉ còn ${v.stock} sản phẩm trong kho`,
          );
        }
        const unitPrice = Number(v.price);
        const lineTotal = unitPrice * reqItem.quantity;
        totalAmount += lineTotal;
        preparedItems.push({
          variant_id: v.id,
          product_name_snapshot: v.product_name,
          variant_label_snapshot: `${v.size} - ${v.color}`,
          unit_price: unitPrice,
          quantity: reqItem.quantity,
          line_total: lineTotal,
        });
      }

      // 4. Tạo đơn hàng
      const orderCode = generateOrderCode();
      const [orderRes] = await conn.query(
        `INSERT INTO orders
          (order_code, user_id, receiver_name, receiver_phone, shipping_address, note, payment_method, status, total_amount, idempotency_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [
          orderCode,
          userId,
          input.receiver_name,
          input.receiver_phone,
          input.shipping_address,
          input.note ?? null,
          input.payment_method,
          totalAmount,
          input.idempotency_key ?? null,
        ],
      );
      const orderId = orderRes.insertId;

      // 5. Tạo chi tiết đơn hàng & trừ tồn kho
      for (const item of preparedItems) {
        await conn.query(
          `INSERT INTO order_items
            (order_id, variant_id, product_name_snapshot, variant_label_snapshot, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.variant_id,
            item.product_name_snapshot,
            item.variant_label_snapshot,
            item.unit_price,
            item.quantity,
            item.line_total,
          ],
        );
        await conn.query('UPDATE product_variants SET stock = stock - ? WHERE id = ?', [item.quantity, item.variant_id]);
      }

      // 6. Ghi lịch sử trạng thái & xoá giỏ hàng nếu đặt từ giỏ
      await conn.query(
        'INSERT INTO order_status_logs (order_id, changed_by, from_status, to_status, note) VALUES (?, ?, NULL, ?, ?)',
        [orderId, userId, 'pending', 'Khách hàng đặt đơn mới'],
      );
      if (input.mode === 'cart') {
        await conn.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
      }

      await conn.commit();
      return { orderId, duplicate: false };
    } catch (err) {
      await conn.rollback();
      if (err?.code === 'ER_DUP_ENTRY' && input.idempotency_key) {
        const existingId = await this.findByIdempotency(userId, input.idempotency_key);
        if (existingId) return { orderId: existingId, duplicate: true };
      }
      throw err;
    } finally {
      conn.release();
    }
  },

  async updateStatusWithTransaction({ orderId, actorId, actorRole, targetStatus, note, allowedFrom }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [rows] = await conn.query('SELECT id, user_id, status FROM orders WHERE id = ? LIMIT 1 FOR UPDATE', [
        orderId,
      ]);
      const order = rows[0];
      if (!order) {
        throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy đơn hàng');
      }
      if (actorRole !== 'admin' && order.user_id !== actorId) {
        throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền thao tác trên đơn hàng này');
      }
      if (!allowedFrom.includes(order.status)) {
        throw new AppError(
          409,
          'INVALID_STATUS_TRANSITION',
          `Không thể chuyển đơn hàng từ trạng thái "${order.status}" sang "${targetStatus}"`,
        );
      }

      // Nếu chuyển sang huỷ đơn thì hoàn trả tồn kho
      if (targetStatus === 'cancelled') {
        const [items] = await conn.query(
          'SELECT variant_id, quantity FROM order_items WHERE order_id = ? ORDER BY variant_id ASC',
          [orderId],
        );
        for (const it of items) {
          await conn.query('UPDATE product_variants SET stock = stock + ? WHERE id = ?', [it.quantity, it.variant_id]);
        }
      }

      await conn.query('UPDATE orders SET status = ? WHERE id = ?', [targetStatus, orderId]);
      await conn.query(
        'INSERT INTO order_status_logs (order_id, changed_by, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)',
        [orderId, actorId, order.status, targetStatus, note ?? null],
      );

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },
};
