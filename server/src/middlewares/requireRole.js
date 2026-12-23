import { AppError } from '../utils/AppError.js';

/** Kiểm tra vai trò của người dùng đã xác thực; sai quyền trả 403. */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này'));
    }
    next();
  };
}
