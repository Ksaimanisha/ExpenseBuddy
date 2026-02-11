import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' },
});

// Add token to all requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    // Also keep userId for now as fallback if needed by some older logic
    const userId = localStorage.getItem('userId');
    if (userId) {
        config.headers['x-user-id'] = userId;
    }
    return config;
});

// ===== Auth =====
export const authAPI = {
    login: (data: { email: string; password: string }) => api.post('/auth/login', data),
    register: (data: { name: string; email: string; password?: string }) =>
        api.post('/auth/register', data),
    getMe: () => api.get('/auth/me'),
    updatePreferences: (data: { currency?: string; monthly_budget?: number }) =>
        api.put('/auth/preferences', data),
};

// ===== Expenses =====
export const expenseAPI = {
    create: (data: any) => api.post('/expenses', data),
    getAll: (params?: any) => api.get('/expenses', { params }),
    getOne: (id: string) => api.get(`/expenses/${id}`),
    update: (id: string, data: any) => api.put(`/expenses/${id}`, data),
    delete: (id: string) => api.delete(`/expenses/${id}`),
};

// ===== Categories =====
export const categoryAPI = {
    getAll: () => api.get('/categories'),
    create: (data: { name: string; color?: string; icon?: string; type?: string }) =>
        api.post('/categories', data),
    update: (id: string, data: any) => api.put(`/categories/${id}`, data),
    delete: (id: string) => api.delete(`/categories/${id}`),
};

// ===== Budgets =====
export const budgetAPI = {
    getAll: (month?: string) => api.get('/budgets', { params: { month } }),
    create: (data: { category: string; monthly_limit: number; month?: string }) =>
        api.post('/budgets', data),
    update: (id: string, data: { monthly_limit: number }) => api.put(`/budgets/${id}`, data),
    delete: (id: string) => api.delete(`/budgets/${id}`),
    getSuggestions: () => api.get('/budgets/suggest'),
};

// ===== Alerts =====
export const alertAPI = {
    getAll: (unreadOnly?: boolean) => api.get('/alerts', { params: { unreadOnly } }),
    markRead: (id: string) => api.put(`/alerts/${id}/read`),
    markAllRead: () => api.put('/alerts/read-all'),
};

// ===== Analytics =====
export const analyticsAPI = {
    getSummary: () => api.get('/analytics/summary'),
    getDaily: (days?: number) => api.get('/analytics/daily', { params: { days } }),
    getMonthly: (months?: number) => api.get('/analytics/monthly', { params: { months } }),
    getInsights: () => api.get('/analytics/insights'),
};

// ===== Chat =====
export const chatAPI = {
    send: (question: string) => api.post('/chat', { question }),
    getHistory: () => api.get('/chat/history'),
};

// ===== Receipts =====
export const receiptAPI = {
    upload: (file: File) => {
        const formData = new FormData();
        formData.append('receipt', file);
        return api.post('/receipts/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    getOne: (id: string) => api.get(`/receipts/${id}`),
    getAll: () => api.get('/receipts'),
    predictCategory: (data: { merchant: string; description?: string; amount?: number }) =>
        api.post('/receipts/predict-category', data),
};

export default api;
