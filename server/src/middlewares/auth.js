import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const unauthorized = (message = 'Chưa đăng nhập hoặc phiên hết hạn') => new AppError(401, 'UNAUTHORIZED', message);

function parseBearer(header) {
  const match = /^Bearer (.+)$/i.exec(header ?? '');
  if (!match) return null;
  const payload = jwt.verify(match[1], env.jwtSecret);
  const id = Number(payload.sub);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return { id, role: payload.role || 'customer' };
}

/** Đọc "Authorization: Bearer <token>", gắn req.user = { id, role }. */
export function requireAuth(req, _res, next) {
  try {
    const user = parseBearer(req.headers.authorization);
    if (!user) return next(unauthorized());
    req.user = user;
    next();
  } catch {
    next(unauthorized());
  }
}

/** Gắn req.user nếu có token hợp lệ; bỏ qua nếu khách chưa đăng nhập. */
export function optionalAuth(req, _res, next) {
  try {
    const user = parseBearer(req.headers.authorization);
    if (user) req.user = user;
  } catch {
    // Public route vẫn cho phép đi tiếp như khách vãng lai
  }
  next();
}
