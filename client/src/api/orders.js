import http from './http.js';

export const ordersApi = {
  create: (data) => http.post('/orders', data).then((r) => r.data),
  listMine: (params) => http.get('/orders', { params }).then((r) => r.data),
  get: (id) => http.get(`/orders/${id}`).then((r) => r.data.order),
  cancel: (id, data) => http.patch(`/orders/${id}/cancel`, data).then((r) => r.data.order),
  listAll: (params) => http.get('/admin/orders', { params }).then((r) => r.data),
  updateStatus: (id, data) => http.patch(`/admin/orders/${id}/status`, data).then((r) => r.data.order),
};
