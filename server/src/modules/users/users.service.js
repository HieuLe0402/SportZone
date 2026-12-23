import { AppError } from '../../utils/AppError.js';
import { usersRepository } from './users.repository.js';

export const usersService = {
  async list(queryParams) {
    const { rows, total } = await usersRepository.list(queryParams);
    return {
      data: rows.map((u) => ({ ...u, is_active: Boolean(u.is_active) })),
      page: queryParams.page,
      limit: queryParams.limit,
      total,
    };
  },

  async updateStatus(adminId, targetId, { is_active }) {
    if (adminId === targetId) {
      throw new AppError(400, 'SELF_LOCK_FORBIDDEN', 'Không thể tự khoá hoặc đổi trạng thái tài khoản của chính mình');
    }
    const existing = await usersRepository.findById(targetId);
    if (!existing) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy người dùng');
    await usersRepository.updateStatus(targetId, { is_active });
    const updated = await usersRepository.findById(targetId);
    const { password_hash: _omit, ...rest } = updated;
    return { ...rest, is_active: Boolean(rest.is_active) };
  },
};
