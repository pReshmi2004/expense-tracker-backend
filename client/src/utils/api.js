import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — clear token and redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ── Auth ───────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)  => api.post('/auth/register', data),
  login:    (data)  => api.post('/auth/login', data),
  me:       ()      => api.get('/auth/me'),
};

// ── Expenses ───────────────────────────────────────────────────────────────
export const expenseAPI = {
  getAll:   (params) => api.get('/expenses', { params }),
  getOne:   (id)     => api.get(`/expenses/${id}`),
  create:   (data)   => api.post('/expenses', data),
  update:   (id, data) => api.put(`/expenses/${id}`, data),
  remove:   (id)     => api.delete(`/expenses/${id}`),
  bulkDelete: (ids)  => api.delete('/expenses', { data: { ids } }),
};

// ── Summary / Charts ───────────────────────────────────────────────────────
export const summaryAPI = {
  overview:    ()       => api.get('/summary/overview'),
  monthly:     (months) => api.get('/summary/monthly', { params: { months } }),
  byCategory:  (params) => api.get('/summary/by-category', { params }),
  trend:       (days)   => api.get('/summary/trend', { params: { days } }),
};

export default api;
