import { z } from 'zod';

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER),
});

export const listOrdersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1_000_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(['pending', 'confirmed', 'shipping', 'completed', 'cancelled']).optional(),
  sort: z.enum(['newest', 'oldest', 'total_desc', 'total_asc']).default('newest'),
});

const orderItemInputSchema = z.object({
  variant_id: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const createOrderSchema = z
  .object({
    receiver_name: z.string().trim().min(2, 'Tên người nhận tối thiểu 2 ký tự').max(100),
    receiver_phone: z.string().trim().regex(/^[0-9+\-\s]{8,20}$/, 'Số điện thoại không hợp lệ (8–20 chữ số)'),
    shipping_address: z.string().trim().min(5, 'Địa chỉ giao hàng quá ngắn').max(255),
    note: z.string().trim().max(500).nullish(),
    payment_method: z.enum(['cod', 'bank_transfer']).default('cod'),
    mode: z.enum(['cart', 'buy_now']).default('cart'),
    items: z.array(orderItemInputSchema).min(1).max(50).optional(),
    idempotency_key: z.string().trim().min(8).max(64).optional(),
  })
  .refine((data) => data.mode !== 'buy_now' || (data.items && data.items.length > 0), {
    message: 'Thiếu danh sách sản phẩm cho chế độ mua ngay',
    path: ['items'],
  });

export const cancelOrderSchema = z.object({
  note: z.string().trim().max(255).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['confirmed', 'shipping', 'completed', 'cancelled']),
  note: z.string().trim().max(255).optional(),
});
