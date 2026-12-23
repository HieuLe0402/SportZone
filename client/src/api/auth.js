import http from './http.js';

export const authApi = {
  login: (data) => http.post('/auth/login', data).then((r) => r.data),
  register: (data) => http.post('/auth/register', data).then((r) => r.data),
  me: () => http.get('/auth/me').then((r) => r.data.user),
  updateProfile: (data) => http.patch('/auth/me', data).then((r) => r.data.user),
};
