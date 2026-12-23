import { z } from 'zod';

export const variantParamsSchema = z.object({
  variantId: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export const addCartItemSchema = z.object({
  variant_id: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1, 'Số lượng tối thiểu là 1').max(99, 'Tối đa 99 sản phẩm mỗi lần'),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Số lượng tối thiểu là 1').max(99, 'Tối đa 99 sản phẩm mỗi lần'),
});
