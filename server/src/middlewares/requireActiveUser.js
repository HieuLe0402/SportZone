import { AppError } from '../utils/AppError.js';
import { usersRepository } from '../modules/users/users.repository.js';

/**
 * Middleware tự viết: kiểm tra tài khoản còn tồn tại và đang hoạt động (is_active = 1).
 * Đồng thời đồng bộ lại role mới nhất từ CSDL để thay đổi quyền có hiệu lực ngay.
 */
export async function requireActiveUser(req, _res, next) {
  try {
    const user = await usersRepository.findById(req.user.id);
    if (!user) {
      return next(new AppError(401, 'UNAUTHORIZED', 'Tài khoản không còn tồn tại'));
    }
    if (!user.is_active) {
      return next(new AppError(403, 'ACCOUNT_LOCKED', 'Tài khoản của bạn đã bị khoá, vui lòng liên hệ quản trị viên'));
    }
    req.user.role = user.role;
    next();
  } catch (err) {
    next(err);
  }
}
