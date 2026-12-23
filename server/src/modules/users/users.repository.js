import { query, execute } from '../../config/db.js';

const AUTH_COLUMNS = 'id, email, password_hash, name, role, is_active, phone, default_address, created_at, updated_at';
const PUBLIC_COLUMNS = 'id, email, name, role, is_active, phone, default_address, created_at, updated_at';

const SORT_MAP = {
  newest: 'created_at DESC, id DESC',
  oldest: 'created_at ASC, id ASC',
  name_asc: 'name ASC, id ASC',
  name_desc: 'name DESC, id DESC',
};

export const usersRepository = {
  async findByEmail(email) {
    const rows = await query(`SELECT ${AUTH_COLUMNS} FROM users WHERE email = ? LIMIT 1`, [email]);
    return rows[0] ?? null;
  },

  async findById(id) {
    const rows = await query(`SELECT ${AUTH_COLUMNS} FROM users WHERE id = ? LIMIT 1`, [id]);
    return rows[0] ?? null;
  },

  async create({ email, passwordHash, name, phone = null, defaultAddress = null }) {
    const result = await execute(
      'INSERT INTO users (email, password_hash, name, role, phone, default_address) VALUES (?, ?, ?, ?, ?, ?)',
      [email, passwordHash, name, 'customer', phone, defaultAddress],
    );
    return result.insertId;
  },

  async updateProfile(id, { name, phone, default_address }) {
    const sets = [];
    const params = [];
    if (name !== undefined) {
      sets.push('name = ?');
      params.push(name);
    }
    if (phone !== undefined) {
      sets.push('phone = ?');
      params.push(phone);
    }
    if (default_address !== undefined) {
      sets.push('default_address = ?');
      params.push(default_address);
    }
    if (sets.length === 0) return;
    await execute(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
  },

  async list({ page, limit, search, role, isActive, sort }) {
    const where = [];
    const params = [];
    if (search) {
      where.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    if (role) {
      where.push('role = ?');
      params.push(role);
    }
    if (isActive !== undefined) {
      where.push('is_active = ?');
      params.push(isActive ? 1 : 0);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const orderBy = SORT_MAP[sort] || SORT_MAP.newest;

    const rows = await query(
      `SELECT ${PUBLIC_COLUMNS} FROM users ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, limit, (page - 1) * limit],
    );
    const [{ total }] = await query(`SELECT COUNT(*) AS total FROM users ${whereSql}`, params);
    return { rows, total };
  },

  async updateStatus(id, { is_active }) {
    const result = await execute('UPDATE users SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, id]);
    return result.affectedRows > 0;
  },
};
