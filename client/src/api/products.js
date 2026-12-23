import http from './http.js';

export const productsApi = {
  list: (params) => http.get('/products', { params }).then((r) => r.data),
  get: (id) => http.get(`/products/${id}`).then((r) => r.data),
  create: (data) => http.post('/products', data).then((r) => r.data),
  update: (id, data) => http.patch(`/products/${id}`, data).then((r) => r.data),
  remove: (id) => http.delete(`/products/${id}`),
  createVariant: (productId, data) => http.post(`/products/${productId}/variants`, data).then((r) => r.data),
  updateVariant: (productId, variantId, data) =>
    http.patch(`/products/${productId}/variants/${variantId}`, data).then((r) => r.data),
  removeVariant: (productId, variantId) => http.delete(`/products/${productId}/variants/${variantId}`),
};
