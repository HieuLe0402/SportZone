import { z } from 'zod';

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

const title = z.string().trim().min(1, 'Tiêu đề không được để trống').max(200);
const description = z.string().max(5000);

export const createItemSchema = z.object({
  title,
  description: description.nullish(),
});

export const updateItemSchema = z
  .object({ title: title.optional(), description: description.nullable().optional() })
  .refine((body) => Object.keys(body).length > 0, { message: 'Cần ít nhất một trường để cập nhật' });
