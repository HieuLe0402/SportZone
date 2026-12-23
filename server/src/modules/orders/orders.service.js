import { AppError } from '../../utils/AppError.js';
import { ordersRepository } from './orders.repository.js';

const formatOrderSummary = (o) => ({
  ...o,
  total_amount: Number(o.total_amount),
  total_quantity: Number(o.total_quantity || 0),
});

const formatOrderDetail = (o) => ({
  ...o,
  total_amount: Number(o.total_amount),
  items: (o.items || []).map((it) => ({
    ...it,
    unit_price: Number(it.unit_price),
    quantity: Number(it.quantity),
    line_total: Number(it.line_total),
  })),
});

const ADMIN_TRANSITIONS = {
  confirmed: ['pending'],
  shipping: ['confirmed'],
  completed: ['shipping'],
  cancelled: ['pending', 'confirmed', 'shipping'],
};

export const ordersService = {
  async create(userId, input) {
    const { orderId, duplicate } = await ordersRepository.createWithTransaction(userId, input);
    const order = await ordersRepository.findById(orderId);
    return { order: formatOrderDetail(order), duplicate };
  },

  async listMine(userId, queryParams) {
    const { rows, total } = await ordersRepository.list({ ...queryParams, userId });
    return { data: rows.map(formatOrderSummary), page: queryParams.page, limit: queryParams.limit, total };
  },

  async listAll(queryParams) {
    const { rows, total } = await ordersRepository.list({ ...queryParams, userId: null });
    return { data: rows.map(formatOrderSummary), page: queryParams.page, limit: queryParams.limit, total };
  },

  async getById(requester, id) {
    const order = await ordersRepository.findById(id);
    if (!order) throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy đơn hàng');
    if (requester.role !== 'admin' && order.user_id !== requester.id) {
      throw new AppError(403, 'FORBIDDEN', 'Bạn không có quyền xem đơn hàng của người khác');
    }
    return formatOrderDetail(order);
  },

  async cancel(requester, id, note) {
    const allowedFrom = requester.role === 'admin' ? ['pending', 'confirmed', 'shipping'] : ['pending'];
    await ordersRepository.updateStatusWithTransaction({
      orderId: id,
      actorId: requester.id,
      actorRole: requester.role,
      targetStatus: 'cancelled',
      note: note || (requester.role === 'admin' ? 'Quản trị viên huỷ đơn' : 'Khách hàng huỷ đơn'),
      allowedFrom,
    });
    return formatOrderDetail(await ordersRepository.findById(id));
  },

  async adminUpdateStatus(adminId, id, { status, note }) {
    const allowedFrom = ADMIN_TRANSITIONS[status] || [];
    await ordersRepository.updateStatusWithTransaction({
      orderId: id,
      actorId: adminId,
      actorRole: 'admin',
      targetStatus: status,
      note: note || `Cập nhật trạng thái sang ${status}`,
      allowedFrom,
    });
    return formatOrderDetail(await ordersRepository.findById(id));
  },
};
