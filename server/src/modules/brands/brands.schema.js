import { z } from 'zod';

export const listBrandsQuerySchema = z.object({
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

const name = z.string().trim().min(1, 'Tên thương hiệu không được để trống').max(120);
const slug = z.string().trim().min(1).max(140).regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường, số và dấu gạch ngang');

export const createBrandSchema = z.object({
  name,
  slug: slug.optional(),
  country: z.string().trim().max(80).nullish(),
  description: z.string().trim().max(2000).nullish(),
  is_active: z.boolean().default(true),
});

export const updateBrandSchema = z
  .object({
    name: name.optional(),
    slug: slug.optional(),
    country: z.string().trim().max(80).nullable().optional(),
    description: z.string().trim().max(2000).nullable().optional(),
    is_active: z.boolean().optional(),
  })
  .refine((b) => Object.keys(b).length > 0, { message: 'Cần ít nhất một trường để cập nhật' });
