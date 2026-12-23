import { AppError } from '../../utils/AppError.js';
import { toSlug } from '../../utils/slug.js';
import { categoriesRepository } from '../categories/categories.repository.js';
import { brandsRepository } from '../brands/brands.repository.js';
import { productsRepository } from './products.repository.js';

const notFound = () => new AppError(404, 'NOT_FOUND', 'Không tìm thấy sản phẩm');
const variantNotFound = () => new AppError(404, 'NOT_FOUND', 'Không tìm thấy biến thể sản phẩm');

const formatVariant = (v) => ({
  ...v,
  price: Number(v.price),
  stock: Number(v.stock),
  is_active: Boolean(v.is_active),
});

const formatProductSummary = (p) => ({
  ...p,
  base_price: Number(p.base_price),
  effective_price: Number(p.effective_price),
  max_price: Number(p.max_price),
  total_stock: Number(p.total_stock),
  variant_count: Number(p.variant_count),
  is_featured: Boolean(p.is_featured),
  is_active: Boolean(p.is_active),
});

const formatProductDetail = (p) => ({
  ...p,
  base_price: Number(p.base_price),
  is_featured: Boolean(p.is_featured),
  is_active: Boolean(p.is_active),
  variants: (p.variants || []).map(formatVariant),
});

async function ensureRefsExist({ category_id, brand_id }) {
  if (category_id !== undefined && !(await categoriesRepository.findById(category_id))) {
    throw new AppError(400, 'INVALID_CATEGORY', 'Danh mục không tồn tại');
  }
  if (brand_id !== undefined && !(await brandsRepository.findById(brand_id))) {
    throw new AppError(400, 'INVALID_BRAND', 'Thương hiệu không tồn tại');
  }
}

export const productsService = {
  async list(q, isAdmin = false) {
    const { rows, total } = await productsRepository.list({
      page: q.page,
      limit: q.limit,
      search: q.search,
      categoryId: q.category_id,
      brandId: q.brand_id,
      productType: q.product_type,
      gender: q.gender,
      minPrice: q.min_price,
      maxPrice: q.max_price,
      inStock: q.in_stock,
      featured: q.featured,
      includeInactive: isAdmin && Boolean(q.include_inactive),
      sort: q.sort,
    });
    return { data: rows.map(formatProductSummary), page: q.page, limit: q.limit, total };
  },

  async get(id, isAdmin = false) {
    const product = await productsRepository.findById(id, { includeInactive: isAdmin });
    if (!product) throw notFound();
    return formatProductDetail(product);
  },

  async create(input) {
    await ensureRefsExist(input);
    const slug = input.slug || `${toSlug(input.name)}-${Date.now().toString(36)}`;
    const variants = input.variants?.length
      ? input.variants
      : [
          {
            sku: `SKU-${Date.now().toString(36).toUpperCase()}`,
            size: 'Tiêu chuẩn',
            color: 'Mặc định',
            price: input.base_price,
            stock: 10,
            is_active: true,
          },
        ];

    try {
      const id = await productsRepository.createWithVariants({ ...input, slug }, variants);
      return formatProductDetail(await productsRepository.findById(id, { includeInactive: true }));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'DUPLICATE_PRODUCT_OR_SKU', 'Slug sản phẩm, SKU hoặc tổ hợp size/màu đã tồn tại');
      }
      throw err;
    }
  },

  async update(id, input) {
    await this.get(id, true);
    await ensureRefsExist(input);
    try {
      await productsRepository.update(id, input);
      return formatProductDetail(await productsRepository.findById(id, { includeInactive: true }));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'SLUG_EXISTS', 'Slug sản phẩm đã tồn tại');
      }
      throw err;
    }
  },

  async remove(id) {
    try {
      if (!(await productsRepository.remove(id))) throw notFound();
    } catch (err) {
      if (err?.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new AppError(409, 'PRODUCT_HAS_ORDERS', 'Sản phẩm đã nằm trong đơn hàng, hãy chuyển sang trạng thái ngừng bán thay vì xoá');
      }
      throw err;
    }
  },

  async createVariant(productId, input) {
    await this.get(productId, true);
    try {
      const variantId = await productsRepository.createVariant(productId, input);
      return formatVariant(await productsRepository.findVariant(productId, variantId));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'DUPLICATE_VARIANT', 'SKU hoặc cặp Size + Màu của sản phẩm đã tồn tại');
      }
      throw err;
    }
  },

  async updateVariant(productId, variantId, input) {
    const existing = await productsRepository.findVariant(productId, variantId);
    if (!existing) throw variantNotFound();
    try {
      await productsRepository.updateVariant(productId, variantId, input);
      return formatVariant(await productsRepository.findVariant(productId, variantId));
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY') {
        throw new AppError(409, 'DUPLICATE_VARIANT', 'SKU hoặc cặp Size + Màu của sản phẩm đã tồn tại');
      }
      throw err;
    }
  },

  async removeVariant(productId, variantId) {
    try {
      if (!(await productsRepository.removeVariant(productId, variantId))) throw variantNotFound();
    } catch (err) {
      if (err?.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new AppError(409, 'VARIANT_HAS_ORDERS', 'Biến thể này đã có trong đơn hàng, hãy tắt kinh doanh thay vì xoá');
      }
      throw err;
    }
  },
};
