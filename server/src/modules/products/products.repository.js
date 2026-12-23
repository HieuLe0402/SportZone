import { pool, query, execute } from '../../config/db.js';

const SORT_MAP = {
  newest: 'p.created_at DESC, p.id DESC',
  price_asc: 'effective_price ASC, p.id DESC',
  price_desc: 'effective_price DESC, p.id DESC',
  name_asc: 'p.name ASC, p.id ASC',
};

export const productsRepository = {
  async list({
    page,
    limit,
    search,
    categoryId,
    brandId,
    productType,
    gender,
    minPrice,
    maxPrice,
    inStock,
    featured,
    includeInactive,
    sort,
  }) {
    const where = [];
    const params = [];

    if (!includeInactive) {
      where.push('p.is_active = 1');
    }
    if (search) {
      where.push('(p.name LIKE ? OR p.short_description LIKE ? OR b.name LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    if (categoryId) {
      where.push('p.category_id = ?');
      params.push(categoryId);
    }
    if (brandId) {
      where.push('p.brand_id = ?');
      params.push(brandId);
    }
    if (productType) {
      where.push('p.product_type = ?');
      params.push(productType);
    }
    if (gender) {
      where.push('p.gender = ?');
      params.push(gender);
    }
    if (featured !== undefined) {
      where.push('p.is_featured = ?');
      params.push(featured ? 1 : 0);
    }

    const having = [];
    const havingParams = [];
    if (minPrice !== undefined) {
      having.push('effective_price >= ?');
      havingParams.push(minPrice);
    }
    if (maxPrice !== undefined) {
      having.push('effective_price <= ?');
      havingParams.push(maxPrice);
    }
    if (inStock) {
      having.push('total_stock > 0');
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const havingSql = having.length ? `HAVING ${having.join(' AND ')}` : '';
    const orderBy = SORT_MAP[sort] || SORT_MAP.newest;

    const baseSelect = `
      SELECT p.id, p.category_id, p.brand_id, p.name, p.slug, p.product_type, p.gender,
             p.short_description, p.thumbnail_url, p.base_price, p.is_featured, p.is_active,
             p.created_at, p.updated_at,
             c.name AS category_name, b.name AS brand_name,
             COALESCE(MIN(CASE WHEN pv.is_active = 1 THEN pv.price END), p.base_price) AS effective_price,
             COALESCE(MAX(CASE WHEN pv.is_active = 1 THEN pv.price END), p.base_price) AS max_price,
             COALESCE(SUM(CASE WHEN pv.is_active = 1 THEN pv.stock ELSE 0 END), 0) AS total_stock,
             COUNT(CASE WHEN pv.is_active = 1 THEN pv.id END) AS variant_count
      FROM products p
      JOIN categories c ON c.id = p.category_id
      JOIN brands b ON b.id = p.brand_id
      LEFT JOIN product_variants pv ON pv.product_id = p.id
      ${whereSql}
      GROUP BY p.id
      ${havingSql}
    `;

    const rows = await query(
      `${baseSelect} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
      [...params, ...havingParams, limit, (page - 1) * limit],
    );
    const countRows = await query(`SELECT COUNT(*) AS total FROM (${baseSelect}) AS sub`, [...params, ...havingParams]);
    return { rows, total: countRows[0]?.total ?? 0 };
  },

  async findById(id, { includeInactive = false } = {}) {
    const activeSql = includeInactive ? '' : 'AND p.is_active = 1';
    const rows = await query(
      `SELECT p.*, c.name AS category_name, b.name AS brand_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       JOIN brands b ON b.id = p.brand_id
       WHERE p.id = ? ${activeSql}
       LIMIT 1`,
      [id],
    );
    if (!rows[0]) return null;
    const varFilter = includeInactive ? '' : 'AND is_active = 1';
    const variants = await query(
      `SELECT id, product_id, sku, size, color, price, stock, is_active, created_at, updated_at
       FROM product_variants
       WHERE product_id = ? ${varFilter}
       ORDER BY id ASC`,
      [id],
    );
    return { ...rows[0], variants };
  },

  async createWithVariants(productData, variants = []) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [res] = await conn.query(
        `INSERT INTO products
          (category_id, brand_id, name, slug, product_type, gender, short_description, description, thumbnail_url, base_price, is_featured, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productData.category_id,
          productData.brand_id,
          productData.name,
          productData.slug,
          productData.product_type,
          productData.gender,
          productData.short_description ?? null,
          productData.description ?? null,
          productData.thumbnail_url ?? null,
          productData.base_price,
          productData.is_featured ? 1 : 0,
          productData.is_active ? 1 : 0,
        ],
      );
      const productId = res.insertId;
      for (const v of variants) {
        await conn.query(
          'INSERT INTO product_variants (product_id, sku, size, color, price, stock, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [productId, v.sku, v.size, v.color, v.price, v.stock, v.is_active ? 1 : 0],
        );
      }
      await conn.commit();
      return productId;
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async update(id, fields) {
    const allowed = [
      'category_id',
      'brand_id',
      'name',
      'slug',
      'product_type',
      'gender',
      'short_description',
      'description',
      'thumbnail_url',
      'base_price',
      'is_featured',
      'is_active',
    ];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      sets.push(`${key} = ?`);
      params.push(key === 'is_featured' || key === 'is_active' ? (fields[key] ? 1 : 0) : fields[key]);
    }
    if (sets.length === 0) return;
    await execute(`UPDATE products SET ${sets.join(', ')} WHERE id = ?`, [...params, id]);
  },

  async remove(id) {
    const result = await execute('DELETE FROM products WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async findVariant(productId, variantId) {
    const rows = await query(
      'SELECT id, product_id, sku, size, color, price, stock, is_active, created_at, updated_at FROM product_variants WHERE id = ? AND product_id = ? LIMIT 1',
      [variantId, productId],
    );
    return rows[0] ?? null;
  },

  async createVariant(productId, v) {
    const result = await execute(
      'INSERT INTO product_variants (product_id, sku, size, color, price, stock, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [productId, v.sku, v.size, v.color, v.price, v.stock, v.is_active ? 1 : 0],
    );
    return result.insertId;
  },

  async updateVariant(productId, variantId, fields) {
    const allowed = ['sku', 'size', 'color', 'price', 'stock', 'is_active'];
    const sets = [];
    const params = [];
    for (const key of allowed) {
      if (fields[key] === undefined) continue;
      sets.push(`${key} = ?`);
      params.push(key === 'is_active' ? (fields[key] ? 1 : 0) : fields[key]);
    }
    if (sets.length === 0) return;
    await execute(`UPDATE product_variants SET ${sets.join(', ')} WHERE id = ? AND product_id = ?`, [
      ...params,
      variantId,
      productId,
    ]);
  },

  async removeVariant(productId, variantId) {
    const result = await execute('DELETE FROM product_variants WHERE id = ? AND product_id = ?', [variantId, productId]);
    return result.affectedRows > 0;
  },
};
