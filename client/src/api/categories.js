import http from './http.js';

export const categoriesApi = {
  list: (params) => http.get('/categories', { params }).then((r) => r.data),
  get: (id) => http.get(`/categories/${id}`).then((r) => r.data),
  create: (data) => http.post('/categories', data).then((r) => r.data),
  update: (id, data) => http.patch(`/categories/${id}`, data).then((r) => r.data),
  remove: (id) => http.delete(`/categories/${id}`),
};
