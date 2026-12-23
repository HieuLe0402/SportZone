import { query, execute } from '../../config/db.js';

const COLUMNS = 'id, title, description, created_at, updated_at';
const UPDATABLE = ['title', 'description'];

// Mọi truy vấn đều ràng buộc owner_id: user chỉ thấy item của mình.
export const itemsRepository = {
  async list(ownerId, { page, limit }) {
    const rows = await query(
      `SELECT ${COLUMNS} FROM items WHERE owner_id = ? ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
      [ownerId, limit, (page - 1) * limit],
    );
    const [{ total }] = await query('SELECT COUNT(*) AS total FROM items WHERE owner_id = ?', [ownerId]);
    return { rows, total };
  },

  async findOne(ownerId, id) {
    const rows = await query(`SELECT ${COLUMNS} FROM items WHERE id = ? AND owner_id = ? LIMIT 1`, [id, ownerId]);
    return rows[0] ?? null;
  },

  /** @returns {Promise<number>} insertId */
  async create(ownerId, { title, description }) {
    const result = await execute('INSERT INTO items (owner_id, title, description) VALUES (?, ?, ?)', [
      ownerId,
      title,
      description ?? null,
    ]);
    return result.insertId;
  },

  async update(ownerId, id, fields) {
    const keys = UPDATABLE.filter((k) => fields[k] !== undefined);
    if (keys.length === 0) return;
    const sets = keys.map((k) => `${k} = ?`).join(', ');
    await execute(`UPDATE items SET ${sets} WHERE id = ? AND owner_id = ?`, [...keys.map((k) => fields[k]), id, ownerId]);
  },

  /** @returns {Promise<boolean>} true nếu đã xoá */
  async remove(ownerId, id) {
    const result = await execute('DELETE FROM items WHERE id = ? AND owner_id = ?', [id, ownerId]);
    return result.affectedRows > 0;
  },
};
