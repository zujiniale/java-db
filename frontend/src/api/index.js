import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401 / 403
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if ((error.response?.status === 401 || error.response?.status === 403) && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/auth/refresh', { refreshToken });
          localStorage.setItem('accessToken', data.accessToken);
          original.headers.Authorization = `Bearer ${data.accessToken}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      } else {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout:   (userId) => api.post('/auth/logout', { userId }),
};

export const usersApi = {
  getAll:          (page = 0, size = 10) => api.get(`/users?page=${page}&size=${size}&sort=username,asc`),
  getById:         (id) => api.get(`/users/${id}`),
  update:          (id, data) => api.put(`/users/${id}`, data),
  changePassword:  (id, data) => api.put(`/users/${id}/password`, data),
  delete:          (id) => api.delete(`/users/${id}`),
};

export default api;
