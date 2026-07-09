const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }

  return res.json();
}

export const api = {
  auth: {
    login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request('/auth/me'),
    adminCheck: () => request('/auth/admin/check'),
  },
  products: {
    list: (category) => request(`/products${category ? `?category=${category}` : ''}`),
    get: (slug) => request(`/products/${slug}`),
    adminList: () => request('/products/admin'),
    create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    bulkUpdate: (products) => request('/products/bulk-update', { method: 'POST', body: JSON.stringify({ products }) }),
    uploadExcel: (file) => {
      const formData = new FormData();
      formData.append('file', file);
      const token = localStorage.getItem('token');
      return fetch(`${API_BASE}/products/upload-excel`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: formData
      }).then(r => r.json());
    },
    history: (id) => request(`/products/${id}/history`),
    uploadImage: (productId, file) => {
      const formData = new FormData();
      formData.append('image', file);
      if (productId) formData.append('product_id', productId);
      const token = localStorage.getItem('token');
      return fetch(`${API_BASE}/products/upload-image`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        body: formData
      }).then(r => r.json());
    },
  },
  categories: {
    list: () => request('/categories'),
  },
  orders: {
    list: () => request('/orders'),
    get: (id) => request(`/orders/${id}`),
    create: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (id, data) => request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(data) }),
  },
  admin: {
    dashboard: () => request('/admin/dashboard'),
    settings: () => request('/admin/settings'),
    updateSettings: (data) => request('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),
    users: () => request('/admin/users'),
    seedAdmin: () => request('/admin/seed-admin', { method: 'POST' }),
  },
  settings: {
    get: () => request('/settings'),
  },
  cutoff: {
    status: () => request('/cutoff-status'),
  },
};
