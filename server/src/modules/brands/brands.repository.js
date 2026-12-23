import { query, execute } from '../../config/db.js';

const COLUMNS = 'id, name, slug, country, description, is_active, created_at, updated_at';
const SORT_MAP = {
  name_asc: 'name ASC, id ASC',
  name_desc: 'name DESC, id DESC',
  newest: 'created_at DESC, id DESC',
  oldest: 'created_at ASC, id ASC',
};

export const brandsRepository = {
  async list({ page, limit, search, includeInactive, sort }) {
    const where = [];
    const params = [];
    if (!includeInactive) where.push('b.is_active = 1');
    if (search) {
      where.push('(b.name LIKE ? OR b.country LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const orderBy = SORT_MAP[sort] || SORT_MAP.name_asc;

    const rows = await query(
      `SELECT b.id, b.name, b.slug, b.country, b.description, b.is_active, b.created_at, b.updated_at,
              COUNT(p.id) AS product_count
       FROM brands b
       LEFT JOIN products p ON p.brand_id = b.id AND p.is_active = 1
       ${whereSql}
       GROUP BY b.id
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit],
    );
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM brands b ${whereSql}`, params);
    return { rows, total };
  },

  async findById(id) {
    const rows = await query(`SELECT ${COLUMNS} FROM brands WHERE id = ? LIMIT 1`, [id]);
    return rows[0] ?? null;
  },

  async create({ name, slug, country, description, is_active }) {
    const result = await execute(
      'INSERT INTO brands (name, slug, country, description, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, slug, country ?? null, description ?? null, is_active ? 1 : 0],
    );
    return result.insertId;
  },

  async update(id, fields) {
    const allowed = ['name', 'slug', 'country', 'description', 'is_active'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      sets.push(`${key} = ?`);
      params.push(key === 'is_active' ? (fields[key] ? 1 : 0) : fields[key]);
    }
    if (sets.length === 0) return;
    await execute(`UPDATE brands SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
  },

  async remove(id) {
    const result = await execute('DELETE FROM brands WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },
};
