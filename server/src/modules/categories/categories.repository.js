import { query, execute } from '../../config/db.js';

const COLUMNS = 'id, name, slug, description, image_url, is_active, created_at, updated_at';
const SORT_MAP = {
  name_asc: 'name ASC, id ASC',
  name_desc: 'name DESC, id DESC',
  newest: 'created_at DESC, id DESC',
  oldest: 'created_at ASC, id ASC',
};

export const categoriesRepository = {
  async list({ page, limit, search, includeInactive, sort }) {
    const where = [];
    const params = [];
    if (!includeInactive) where.push('c.is_active = 1');
    if (search) {
      where.push('(c.name LIKE ? OR c.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const orderBy = SORT_MAP[sort] || SORT_MAP.name_asc;

    const rows = await query(
      `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.is_active, c.created_at, c.updated_at,
              COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
       ${whereSql}
       GROUP BY c.id
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit],
    );
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM categories c ${whereSql}`, params);
    return { rows, total };
  },

  async findById(id) {
    const rows = await query(`SELECT ${COLUMNS} FROM categories WHERE id = ? LIMIT 1`, [id]);
    return rows[0] ?? null;
  },

  async create({ name, slug, description, image_url, is_active }) {
    const result = await execute(
      'INSERT INTO categories (name, slug, description, image_url, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, slug, description ?? null, image_url ?? null, is_active ? 1 : 0],
    );
    return result.insertId;
  },

  async update(id, fields) {
    const allowed = ['name', 'slug', 'description', 'image_url', 'is_active'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      sets.push(`${key} = ?`);
      params.push(key === 'is_active' ? (fields[key] ? 1 : 0) : fields[key]);
    }
    if (sets.length === 0) return;
    await execute(`UPDATE categories SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
  },

  async remove(id) {
    const result = await execute('DELETE FROM categories WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
