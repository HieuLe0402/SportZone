import http from './http.js';

export const statsApi = {
  getDashboard: () => http.get('/admin/stats').then((r) => r.data),
};

export const adminUsersApi = {
  list: (params) => http.get('/admin/users', { params }).then((r) => r.data),
  updateStatus: (id, data) => http.patch(`/admin/users/${id}/status`, data).then((r) => r.data.user),
};

export const uploadsApi = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return http.post('/uploads/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
};
