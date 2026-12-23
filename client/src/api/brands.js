import http from './http.js';

export const brandsApi = {
  list: (params) => http.get('/brands', { params }).then((r) => r.data),
  get: (id) => http.get(`/brands/${id}`).then((r) => r.data),
  create: (data) => http.post('/brands', data).then((r) => r.data),
  update: (id, data) => http.patch(`/brands/${id}`, data).then((r) => r.data),
  remove: (id) => http.delete(`/brands/${id}`),
};
