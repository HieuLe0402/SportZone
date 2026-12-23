import http from './http.js';

export const cartApi = {
  get: () => http.get('/cart').then((r) => r.data),
  addItem: (data) => http.post('/cart/items', data).then((r) => r.data),
  updateItem: (variantId, data) => http.patch(`/cart/items/${variantId}`, data).then((r) => r.data),
  removeItem: (variantId) => http.delete(`/cart/items/${variantId}`).then((r) => r.data),
  clear: () => http.delete('/cart').then((r) => r.data),
};
