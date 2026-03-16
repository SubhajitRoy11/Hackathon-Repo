import axios from 'axios';

const API = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000' });

API.interceptors.request.use((config) => {
  const saved = localStorage.getItem('neo_user');
  if (saved) {
    const user = JSON.parse(saved);
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// AUTH
export const register   = (d)  => API.post('/api/auth/register', d);
export const login      = (d)  => API.post('/api/auth/login', d);

// CASES
export const submitCase      = (fd) => API.post('/api/cases', fd);        // FormData (has file)
export const getMyCases      = ()   => API.get('/api/cases');              // role-filtered
export const updateStatus    = (id, d) => API.patch(`/api/cases/${id}/status`, d);
export const assignCase      = (id, assignedTo) => API.patch(`/api/cases/${id}/assign`, { assignedTo });

// PUBLIC HUB — no auth needed
export const getPublicCases  = ()   => API.get('/api/cases/public');

export default API;
