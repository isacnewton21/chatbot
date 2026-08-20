import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Token automatically to every request if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Authentication APIs
export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: (name, email, password) => api.post('/api/auth/register', { name, email, password }),
  adminLogin: (email, password) => api.post('/api/admin/login', { email, password }),
  getProfile: () => api.get('/api/auth/me'),
};

// Chat APIs (Both Guest & Logged-in Users)
export const chatApi = {
  sendMessage: (message, conversation_id = null) =>
    api.post('/api/chat/message', { message, conversation_id }),
};

// Conversation Management APIs (Logged-in Users)
export const conversationApi = {
  getConversations: () => api.get('/api/conversations'),
  getMessages: (conversationId) => api.get(`/api/conversations/${conversationId}/messages`),
  deleteConversation: (conversationId) => api.delete(`/api/conversations/${conversationId}`),
};

// Admin Panel APIs
export const adminApi = {
  getAnalytics: () => api.get('/api/admin/analytics'),
  getKnowledge: () => api.get('/api/admin/knowledge'),
  createKnowledge: (data) => api.post('/api/admin/knowledge', data),
  updateKnowledge: (id, data) => api.put(`/api/admin/knowledge/${id}`, data),
  deleteKnowledge: (id) => api.delete(`/api/admin/knowledge/${id}`),
  getCategories: () => api.get('/api/admin/categories'),
  createCategory: (data) => api.post('/api/admin/categories', data),
  getUnanswered: () => api.get('/api/admin/unanswered'),
};

export default api;