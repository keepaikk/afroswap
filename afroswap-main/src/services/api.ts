import axios from 'axios';
import { Product, Order, User, TradeStatus } from '../types';

// Configure base API URL - would point to real backend
const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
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
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// User Authentication
export const authAPI = {
  login: async (walletAddress: string, signature: string) => {
    const response = await api.post('/auth/login', { walletAddress, signature });
    return response.data;
  },
  
  register: async (userData: Partial<User>) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/auth/logout');
    localStorage.removeItem('authToken');
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

// Products API
export const productsAPI = {
  getAll: async (filters?: any) => {
    const response = await api.get('/products', { params: filters });
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
  
  create: async (productData: Partial<Product>) => {
    const response = await api.post('/products', productData);
    return response.data;
  },
  
  update: async (id: string, productData: Partial<Product>) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
  
  search: async (query: string, filters?: any) => {
    const response = await api.get('/products/search', { 
      params: { q: query, ...filters } 
    });
    return response.data;
  },
};

// Orders/Trades API
export const ordersAPI = {
  getAll: async (userId?: string) => {
    const response = await api.get('/orders', { params: { userId } });
    return response.data;
  },
  
  getById: async (id: string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },
  
  create: async (orderData: Partial<Order>) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },
  
  updateStatus: async (id: string, status: TradeStatus, metadata?: any) => {
    const response = await api.patch(`/orders/${id}/status`, { status, ...metadata });
    return response.data;
  },
  
  initiateEscrow: async (orderId: string) => {
    const response = await api.post(`/orders/${orderId}/escrow`);
    return response.data;
  },
  
  releaseEscrow: async (orderId: string, signature: string) => {
    const response = await api.post(`/orders/${orderId}/release`, { signature });
    return response.data;
  },
  
  dispute: async (orderId: string, reason: string, evidence?: any) => {
    const response = await api.post(`/orders/${orderId}/dispute`, { reason, evidence });
    return response.data;
  },
};

// File Upload API
export const uploadAPI = {
  uploadImage: async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.url;
  },
  
  uploadMultiple: async (files: File[]) => {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`images[${index}]`, file);
    });
    
    const response = await api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.urls;
  },
};

// Messages/Chat API
export const messagesAPI = {
  getConversation: async (orderId: string) => {
    const response = await api.get(`/messages/${orderId}`);
    return response.data;
  },
  
  sendMessage: async (orderId: string, message: string, type = 'text') => {
    const response = await api.post(`/messages/${orderId}`, { message, type });
    return response.data;
  },
  
  markRead: async (orderId: string) => {
    const response = await api.patch(`/messages/${orderId}/read`);
    return response.data;
  },
};

// Admin API
export const adminAPI = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  
  getUsers: async (page = 1, limit = 50) => {
    const response = await api.get('/admin/users', { params: { page, limit } });
    return response.data;
  },
  
  getDisputes: async () => {
    const response = await api.get('/admin/disputes');
    return response.data;
  },
  
  resolveDispute: async (orderId: string, resolution: 'buyer' | 'seller', reason: string) => {
    const response = await api.post(`/admin/disputes/${orderId}/resolve`, { resolution, reason });
    return response.data;
  },
  
  suspendUser: async (userId: string, reason: string) => {
    const response = await api.post(`/admin/users/${userId}/suspend`, { reason });
    return response.data;
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },
  
  markRead: async (id: string) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },
  
  markAllRead: async () => {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  },
};

export default api;