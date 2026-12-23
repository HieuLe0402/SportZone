import { z } from 'zod';

const boolFlag = z
  .enum(['true', 'false', '1', '0'])
  .optional()
  .transform((v) => (v === undefined ? undefined : v === 'true' || v === '1'));

export const listProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(120).optional(),
  category_id: z.coerce.number().int().positive().optional(),
  brand_id: z.coerce.number().int().positive().optional(),
  product_type: z.enum(['apparel', 'footwear', 'equipment']).optional(),
  gender: z.enum(['unisex', 'men', 'women']).optional(),
  min_price: z.coerce.number().min(0).optional(),
  max_price: z.coerce.number().min(0).optional(),
  in_stock: boolFlag,
  featured: boolFlag,
  include_inactive: boolFlag,
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'name_asc']).default('newest'),
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export const variantParamsSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  variantId: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export const variantInputSchema = z.object({
  sku: z.string().trim().min(2, 'SKU tối thiểu 2 ký tự').max(64),
  size: z.string().trim().min(1, 'Size/kích cỡ không được để trống').max(40),
  color: z.string().trim().min(1, 'Màu sắc không được để trống').max(60),
  price: z.coerce.number().min(1000, 'Giá tối thiểu 1.000₫').max(1_000_000_000),
  stock: z.coerce.number().int().min(0, 'Tồn kho không được âm').max(1_000_000),
  is_active: z.boolean().default(true),
});

export const updateVariantSchema = variantInputSchema
  .partial()
  .refine((b) => Object.keys(b).length > 0, { message: 'Cần ít nhất một trường để cập nhật biến thể' });

const slug = z.string().trim().min(1).max(220).regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang');

export const createProductSchema = z.object({
  category_id: z.coerce.number().int().positive(),
  brand_id: z.coerce.number().int().positive(),
  name: z.string().trim().min(2, 'Tên sản phẩm tối thiểu 2 ký tự').max(200),
  slug: slug.optional(),
  product_type: z.enum(['apparel', 'footwear', 'equipment']),
  gender: z.enum(['unisex', 'men', 'women']).default('unisex'),
  short_description: z.string().trim().max(300).nullish(),
  description: z.string().trim().max(10000).nullish(),
  thumbnail_url: z.string().trim().max(500).nullish(),
  base_price: z.coerce.number().min(1000, 'Giá tối thiểu 1.000₫').max(1_000_000_000),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  variants: z.array(variantInputSchema).min(1, 'Sản phẩm cần ít nhất 1 biến thể (size/màu)').max(50).optional(),
});

export const updateProductSchema = z
  .object({
    category_id: z.coerce.number().int().positive().optional(),
    brand_id: z.coerce.number().int().positive().optional(),
    name: z.string().trim().min(2).max(200).optional(),
    slug: slug.optional(),
    product_type: z.enum(['apparel', 'footwear', 'equipment']).optional(),
    gender: z.enum(['unisex', 'men', 'women']).optional(),
    short_description: z.string().trim().max(300).nullable().optional(),
    description: z.string().trim().max(10000).nullable().optional(),
    thumbnail_url: z.string().trim().max(500).nullable().optional(),
    base_price: z.coerce.number().min(1000).max(1_000_000_000).optional(),
    is_featured: z.boolean().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((b) => Object.keys(b).length > 0, { message: 'Cần ít nhất một trường để cập nhật' });
