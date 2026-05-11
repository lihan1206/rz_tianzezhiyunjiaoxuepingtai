const API_PREFIX = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('rz_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_PREFIX}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || '请求失败');
    error.payload = payload;
    error.status = response.status;
    throw error;
  }

  return payload.data;
}

export const api = {
  health: () => request('/health'),
  overview: () => request('/overview'),
  products: () => request('/products'),
  faqs: () => request('/faqs'),
  quote: (data) => request('/quotes', { method: 'POST', body: JSON.stringify(data) }),
  lookupCustomer: (phone) => request(`/customer/lookup?phone=${encodeURIComponent(phone)}`),
  customerPolicies: (phone) => request(`/customer/policies?phone=${encodeURIComponent(phone)}`),
  customerClaims: (phone) => request(`/customer/claims?phone=${encodeURIComponent(phone)}`),
  claim: (data) => request('/claims', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/me'),
  adminProducts: () => request('/admin/products'),
  createProduct: (data) => request('/admin/products', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id, data) => request(`/admin/products/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
  adminCustomers: (params = '') => request(`/admin/customers${params}`),
  createCustomer: (data) => request('/admin/customers', { method: 'POST', body: JSON.stringify(data) }),
  updateCustomer: (id, data) => request(`/admin/customers/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteCustomer: (id) => request(`/admin/customers/${id}`, { method: 'DELETE' }),
  adminPolicies: (params = '') => request(`/admin/policies${params}`),
  createPolicy: (data) => request('/admin/policies', { method: 'POST', body: JSON.stringify(data) }),
  updatePolicy: (id, data) => request(`/admin/policies/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deletePolicy: (id) => request(`/admin/policies/${id}`, { method: 'DELETE' }),
  adminClaims: (params = '') => request(`/admin/claims${params}`),
  updateClaim: (id, data) => request(`/admin/claims/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteClaim: (id) => request(`/admin/claims/${id}`, { method: 'DELETE' }),
  stats: () => request('/admin/stats'),
};

export function setToken(token) {
  localStorage.setItem('rz_token', token);
}

export function clearToken() {
  localStorage.removeItem('rz_token');
}

