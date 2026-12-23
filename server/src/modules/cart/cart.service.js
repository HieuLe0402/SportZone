import { AppError } from '../../utils/AppError.js';
import { cartRepository } from './cart.repository.js';

function formatCart(rows) {
  const items = rows.map((r) => {
    const price = Number(r.price);
    const quantity = Number(r.quantity);
    const stock = Number(r.stock);
    const available = Boolean(r.variant_active) && Boolean(r.product_active) && stock > 0;
    return {
      id: r.id,
      variant_id: r.variant_id,
      product_id: r.product_id,
      product_name: r.product_name,
      product_slug: r.product_slug,
      brand_name: r.brand_name,
      category_name: r.category_name,
      thumbnail_url: r.thumbnail_url,
      sku: r.sku,
      size: r.size,
      color: r.color,
      price,
      stock,
      quantity,
      line_total: price * quantity,
      available,
      exceeds_stock: quantity > stock,
    };
  });

  const total_items = items.reduce((s, it) => s + it.quantity, 0);
  const subtotal = items.reduce((s, it) => s + it.line_total, 0);
  return { items, total_items, subtotal };
}

function assertVariantAvailable(variant, desiredQty) {
  if (!variant) {
    throw new AppError(404, 'VARIANT_NOT_FOUND', 'Biến thể sản phẩm không tồn tại');
  }
  if (!variant.product_active || !variant.variant_active) {
    throw new AppError(409, 'PRODUCT_UNAVAILABLE', 'Sản phẩm này hiện đã ngừng kinh doanh');
  }
  if (variant.stock <= 0) {
    throw new AppError(409, 'OUT_OF_STOCK', `${variant.product_name} (${variant.size} - ${variant.color}) đã hết hàng`);
  }
  if (desiredQty > variant.stock) {
    throw new AppError(
      409,
      'INSUFFICIENT_STOCK',
      `${variant.product_name} (${variant.size} - ${variant.color}) chỉ còn ${variant.stock} sản phẩm trong kho`,
    );
  }
}

export const cartService = {
  async getCart(userId) {
    const rows = await cartRepository.findByUserId(userId);
    return formatCart(rows);
  },

  async addItem(userId, { variant_id, quantity }) {
    const variant = await cartRepository.findVariant(variant_id);
    const existing = await cartRepository.findCartRow(userId, variant_id);
    const newQty = (existing ? Number(existing.quantity) : 0) + quantity;
    assertVariantAvailable(variant, newQty);
    await cartRepository.upsert(userId, variant_id, newQty);
    return this.getCart(userId);
  },

  async updateItem(userId, variantId, { quantity }) {
    const existing = await cartRepository.findCartRow(userId, variantId);
    if (!existing) {
      throw new AppError(404, 'CART_ITEM_NOT_FOUND', 'Sản phẩm không có trong giỏ hàng');
    }
    const variant = await cartRepository.findVariant(variantId);
    assertVariantAvailable(variant, quantity);
    await cartRepository.updateQuantity(userId, variantId, quantity);
    return this.getCart(userId);
  },

  async removeItem(userId, variantId) {
    if (!(await cartRepository.removeItem(userId, variantId))) {
      throw new AppError(404, 'CART_ITEM_NOT_FOUND', 'Sản phẩm không có trong giỏ hàng');
    }
    return this.getCart(userId);
  },

  async clearCart(userId) {
    await cartRepository.clear(userId);
    return { items: [], total_items: 0, subtotal: 0 };
  },
};
