import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('mediconnect_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('mediconnect_token')) {
      localStorage.removeItem('mediconnect_token');
      localStorage.removeItem('mediconnect_user');
    }
    return Promise.reject(error);
  }
);

export const healthApi = {
  check: () => api.get('/health'),
};

export const authApi = {
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const patientApi = {
  getDashboard: () => api.get('/patients/dashboard'),
  addSymptom: (symptomId) => api.post('/patients/symptoms', { symptomId }),
};

export const doctorApi = {
  list: (params) => api.get('/doctors', { params }),
  get: (id) => api.get(`/doctors/${id}`),
};

export const hospitalApi = {
  list: (params) => api.get('/hospitals', { params }),
  get: (id) => api.get(`/hospitals/${id}`),
};

export const specializationApi = {
  list: () => api.get('/specializations'),
  symptoms: () => api.get('/specializations/symptoms/all'),
  services: () => api.get('/specializations/services/all'),
};

export const assistantApi = {
  suggestions: () => api.get('/assistant/suggestions'),
  query: (query) => api.post('/assistant/query', { query }),
};

export const graphApi = {
  getGraph: (params) => api.get('/graph', { params }),
  getPath: (sourceId, targetId) => api.get('/graph/path', { params: { sourceId, targetId } }),
  getMetadata: () => api.get('/graph/metadata'),
};

export const analyticsApi = {
  get: () => api.get('/analytics'),
};

export const adminApi = {
  overview: () => api.get('/admin/overview'),
  createDoctor: (data) => api.post('/admin/doctors', data),
  updateDoctor: (id, data) => api.put(`/admin/doctors/${id}`, data),
  verifyDoctor: (id, verified) => api.patch(`/admin/doctors/${id}/verify`, { verified }),
  deleteDoctor: (id) => api.delete(`/admin/doctors/${id}`),
  createHospital: (data) => api.post('/admin/hospitals', data),
  updateHospital: (id, data) => api.put(`/admin/hospitals/${id}`, data),
  deleteHospital: (id) => api.delete(`/admin/hospitals/${id}`),
  createSpecialization: (data) => api.post('/admin/specializations', data),
  deleteSpecialization: (id) => api.delete(`/admin/specializations/${id}`),
};

export default api;
