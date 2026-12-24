import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Email không hợp lệ').max(255);
const password = z
  .string()
  .min(8, 'Mật khẩu tối thiểu 8 ký tự')
  .max(72, 'Mật khẩu tối đa 72 ký tự')
  .regex(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ cái in hoa (A-Z)')
  .regex(/[^A-Za-z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt (ví dụ: @, #, !, $...)');
const name = z.string().trim().min(1, 'Tên không được để trống').max(100);
const phone = z.string().trim().regex(/^[0-9+\-\s]{8,20}$/, 'Số điện thoại không hợp lệ (8–20 chữ số)');
const defaultAddress = z.string().trim().max(255);

export const registerSchema = z.object({
  email,
  password,
  name,
  phone: phone.optional().or(z.literal('')).transform((v) => (v === '' ? undefined : v)),
  default_address: defaultAddress.optional().or(z.literal('')).transform((v) => (v === '' ? undefined : v)),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Mật khẩu không được để trống').max(72),
});

export const updateProfileSchema = z
  .object({
    name: name.optional(),
    phone: phone.nullable().optional().or(z.literal('')).transform((v) => (v === '' ? null : v)),
    default_address: defaultAddress.nullable().optional().or(z.literal('')).transform((v) => (v === '' ? null : v)),
  })
  .refine((body) => Object.keys(body).length > 0, { message: 'Cần ít nhất một trường để cập nhật' });
