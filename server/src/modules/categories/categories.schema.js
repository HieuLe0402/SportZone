import { z } from 'zod';

export const listCategoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(100).optional(),
  include_inactive: z
    .enum(['true', 'false', '1', '0'])
    .optional()
    .transform((v) => v === 'true' || v === '1'),
  sort: z.enum(['name_asc', 'name_desc', 'newest', 'oldest']).default('name_asc'),
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

const name = z.string().trim().min(1, 'Tên danh mục không được để trống').max(120);
const slug = z.string().trim().min(1).max(140).regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang');
const description = z.string().trim().max(2000);
const imageUrl = z.string().trim().max(500);

export const createCategorySchema = z.object({
  name,
  slug: slug.optional(),
  description: description.nullish(),
  image_url: imageUrl.nullish(),
  is_active: z.boolean().default(true),
});

export const updateCategorySchema = z
  .object({
    name: name.optional(),
    slug: slug.optional(),
    description: description.nullable().optional(),
    image_url: imageUrl.nullable().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((b) => Object.keys(b).length > 0, { message: 'Cần ít nhất một trường để cập nhật' });
