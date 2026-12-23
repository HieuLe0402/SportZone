import http from './http.js';

export const itemsApi = {
  list: ({ page = 1, limit = 10 } = {}) => http.get('/items', { params: { page, limit } }).then((r) => r.data),
  create: (input) => http.post('/items', input).then((r) => r.data),
  update: (id, input) => http.patch(`/items/${id}`, input).then((r) => r.data),
  remove: (id) => http.delete(`/items/${id}`),
};
