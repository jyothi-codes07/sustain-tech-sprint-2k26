const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const TOKEN_KEY = 'greencampus_jwt';

let onUnauthorizedHandler = null;

export function setOnUnauthorized(handler) {
  onUnauthorizedHandler = handler;
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function request(path, { method = 'GET', body, isFormData = false } = {}) {
  const token = getToken();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const err = new Error('Cannot reach the GreenCampus backend server. Make sure it is running on port 5000.');
    err.status = 0;
    throw err;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (
    response.status === 401 &&
    path !== '/auth/login' &&
    path !== '/auth/register' &&
    path !== '/auth/forgot-password' &&
    path !== '/auth/reset-password'
  ) {
    setToken('');
    if (onUnauthorizedHandler) onUnauthorizedHandler();
    const err = new Error(data?.message || 'Your session has expired. Please sign in again.');
    err.status = 401;
    throw err;
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export const api = {
  // Health
  health: () => request('/health'),

  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload }),
  forgotPassword: (email) =>
    request('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (payload) =>
    request('/auth/reset-password', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),

  // Issues
  getIssues: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'all') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/issues${suffix}`);
  },
  getMapIssues: () => request('/issues/map'),
  getIssue: (id) => request(`/issues/${encodeURIComponent(id)}`),
  createIssue: (formData) =>
    request('/issues', { method: 'POST', body: formData, isFormData: true }),
  toggleSupport: (id) =>
    request(`/issues/${encodeURIComponent(id)}/support`, { method: 'PATCH' }),
  updatePriority: (id, priority) =>
    request(`/issues/${encodeURIComponent(id)}/priority`, {
      method: 'PATCH',
      body: { priority },
    }),
  assignIssue: (id, payload) =>
    request(`/issues/${encodeURIComponent(id)}/assign`, {
      method: 'PATCH',
      body: payload,
    }),
  resolveDuplicate: (id, decision, originalTrackingId) =>
    request(`/issues/${encodeURIComponent(id)}/duplicate`, {
      method: 'PATCH',
      body: { decision, originalTrackingId },
    }),
  startTask: (id) =>
    request(`/issues/${encodeURIComponent(id)}/start`, { method: 'PATCH' }),
  submitWork: (id, formData) =>
    request(`/issues/${encodeURIComponent(id)}/submit`, {
      method: 'PATCH',
      body: formData,
      isFormData: true,
    }),
  reportUnable: (id, reason) =>
    request(`/issues/${encodeURIComponent(id)}/unable`, {
      method: 'PATCH',
      body: { reason },
    }),
  verifyIssue: (id, decision, note) =>
    request(`/issues/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
      body: { decision, note },
    }),

  // Uploads (Cloudinary)
  uploadImage: (file, folder = 'before') => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('folder', folder);
    return request('/upload', { method: 'POST', body: fd, isFormData: true });
  },

  // Analytics & Staff (Admin)
  getAnalytics: () => request('/analytics'),
  getStaff: () => request('/users/staff'),
};
