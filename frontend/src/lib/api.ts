import axios from 'axios';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:12001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = Cookies.get('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data: { email: string; password: string; name?: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  requestOTP: (email: string) =>
    api.post('/auth/request-otp', { email }),
  verifyOTP: (data: { email: string; otp: string }) =>
    api.post('/auth/verify-otp', data),
  socialLogin: (data: { email: string; name: string; avatar?: string; provider: string; provider_id: string }) =>
    api.post('/auth/social-login', data),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  resetPassword: (data: { token: string; password: string }) =>
    api.post('/auth/reset-password', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: { name?: string; phone?: string }) =>
    api.put('/auth/profile', data),
};

// Products APIs
export const productsAPI = {
  getAll: (params?: {
    category?: string;
    search?: string;
    sort?: string;
    min_price?: number;
    max_price?: number;
    featured?: boolean;
    page?: number;
    limit?: number;
  }) => api.get('/products', { params }),
  getBySlug: (slug: string) => api.get(`/products/${slug}`),
  getFeatured: (limit?: number) => api.get('/products/featured', { params: { limit } }),
  search: (q: string) => api.get('/products/search', { params: { q } }),
};

// Categories APIs
export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug: string) => api.get(`/categories/${slug}`),
  getWithProducts: () => api.get('/categories/with-products'),
};

// Wishlist APIs
export const wishlistAPI = {
  get: () => api.get('/wishlist'),
  add: (product_id: number) => api.post('/wishlist', { product_id }),
  remove: (product_id: number) => api.delete(`/wishlist/${product_id}`),
  check: (product_id: number) => api.get(`/wishlist/check/${product_id}`),
  count: () => api.get('/wishlist/count'),
  clear: () => api.delete('/wishlist/clear'),
};

// Enquiry APIs
export const enquiryAPI = {
  submit: (data: {
    name: string;
    email: string;
    phone?: string;
    message: string;
    product_id?: number;
    product_name?: string;
    product_url?: string;
  }) => api.post('/enquiry', data),
  requestCallback: (data: { name?: string; phone: string; preferred_time?: string }) =>
    api.post('/enquiry/callback', data),
  subscribeNotify: (email: string) =>
    api.post('/enquiry/notify', { email }),
  getMyEnquiries: () => api.get('/enquiry/my-enquiries'),
};

// Config API
export const configAPI = {
  get: () => api.get('/config'),
};

// Admin APIs
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  // Products
  getProducts: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/admin/products', { params }),
  createProduct: (data: any) => api.post('/admin/products', data),
  updateProduct: (id: number, data: any) => api.put(`/admin/products/${id}`, data),
  deleteProduct: (id: number) => api.delete(`/admin/products/${id}`),
  // Categories
  getCategories: () => api.get('/admin/categories'),
  createCategory: (data: any) => api.post('/admin/categories', data),
  updateCategory: (id: number, data: any) => api.put(`/admin/categories/${id}`, data),
  deleteCategory: (id: number) => api.delete(`/admin/categories/${id}`),
  // Enquiries
  getEnquiries: (params?: { status?: string; page?: number }) =>
    api.get('/admin/enquiries', { params }),
  updateEnquiry: (id: number, data: any) => api.put(`/admin/enquiries/${id}`, data),
  // Callbacks
  getCallbacks: (params?: { status?: string }) =>
    api.get('/admin/callbacks', { params }),
  updateCallback: (id: number, data: any) => api.put(`/admin/callbacks/${id}`, data),
  // Subscribers
  getSubscribers: () => api.get('/admin/subscribers'),
  // Banners
  getBanners: () => api.get('/admin/banners'),
  createBanner: (data: any) => api.post('/admin/banners', data),
  updateBanner: (id: number, data: any) => api.put(`/admin/banners/${id}`, data),
  deleteBanner: (id: number) => api.delete(`/admin/banners/${id}`),
  // Config
  getConfig: () => api.get('/admin/config'),
  updateConfig: (data: any) => api.put('/admin/config', data),
  // Feature flags
  getFeatureFlags: () => api.get('/admin/feature-flags'),
  updateFeatureFlag: (data: { key: string; value: string }) =>
    api.put('/admin/feature-flags', data),
  // Wishlist insights
  getWishlistInsights: () => api.get('/admin/wishlist-insights'),
};

export default api;
