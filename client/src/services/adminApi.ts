import {
  Banner,
  CategoryNode,
  Collection,
  MediaItem,
  PaginatedProducts,
  Product,
  Review,
  WebsiteSettings,
} from '../types';
import { apiRequest } from './api';

export interface AdminAnalyticsOverview {
  inventory: {
    totalProducts: number;
    activeProducts: number;
    draftProducts: number;
    outOfStockProducts: number;
    newArrivalProducts: number;
    bestSellerProducts: number;
    totalMainCategories: number;
    totalSubcategories: number;
    totalCollections: number;
    activeBanners: number;
    pendingReviews: number;
    approvedReviews: number;
    totalInquiries: number;
  };
  whatsapp: {
    totalClicks: number;
    last30DaysClicks: number;
    clicksByType: { type: string; count: number }[];
    topInquiredProducts: {
      _id: string;
      productName: string;
      clicks: number;
      lastClickedAt: string;
    }[];
    recentClicks: {
      _id: string;
      type: string;
      productName: string;
      productSku: string;
      selectedColor: string;
      selectedSize: string;
      quantity: number;
      createdAt: string;
    }[];
  };
}

export const adminApi = {
  login: (email: string, password: string) =>
    apiRequest<{
      token: string;
      admin: { id: string; name: string; email: string; lastLoginAt?: string };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiRequest('/auth/logout', { method: 'POST', auth: true }),

  getMe: () =>
    apiRequest<{ _id: string; name: string; email: string; lastLoginAt?: string }>(
      '/auth/me',
      { auth: true }
    ),

  updateProfile: (name: string, email: string) =>
    apiRequest('/auth/profile', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ name, email }),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest('/auth/change-password', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  getAnalytics: () =>
    apiRequest<AdminAnalyticsOverview>('/analytics/overview', { auth: true }),

  // Products
  getProducts: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') qs.set(k, String(v));
    }
    const query = qs.toString();
    return apiRequest<PaginatedProducts>(`/products/admin/all${query ? `?${query}` : ''}`, {
      auth: true,
    });
  },

  getProductById: (id: string) =>
    apiRequest<Product>(`/products/admin/${id}`, { auth: true }),

  createProduct: (data: Record<string, unknown>) =>
    apiRequest<Product>('/products', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  updateProduct: (id: string, data: Record<string, unknown>) =>
    apiRequest<Product>(`/products/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  duplicateProduct: (id: string) =>
    apiRequest<Product>(`/products/${id}/duplicate`, {
      method: 'POST',
      auth: true,
    }),

  bulkUpdateProductStatus: (ids: string[], status: 'active' | 'draft') =>
    apiRequest('/products/bulk-status', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ ids, status }),
    }),

  deleteProduct: (id: string) =>
    apiRequest(`/products/${id}`, { method: 'DELETE', auth: true }),

  // Categories
  getCategories: () =>
    apiRequest<{ tree: CategoryNode[]; flat: CategoryNode[] }>('/categories/admin/all', {
      auth: true,
    }),

  createCategory: (data: Record<string, unknown>) =>
    apiRequest<CategoryNode>('/categories', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  updateCategory: (id: string, data: Record<string, unknown>) =>
    apiRequest<CategoryNode>(`/categories/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  reorderCategories: (items: { id: string; displayOrder: number }[]) =>
    apiRequest('/categories/reorder', {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ items }),
    }),

  deleteCategory: (id: string) =>
    apiRequest(`/categories/${id}`, { method: 'DELETE', auth: true }),

  // Collections
  getCollections: () =>
    apiRequest<Collection[]>('/collections/admin/all', { auth: true }),

  createCollection: (data: Record<string, unknown>) =>
    apiRequest<Collection>('/collections', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  updateCollection: (id: string, data: Record<string, unknown>) =>
    apiRequest<Collection>(`/collections/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  deleteCollection: (id: string) =>
    apiRequest(`/collections/${id}`, { method: 'DELETE', auth: true }),

  // Banners
  getBanners: () => apiRequest<Banner[]>('/banners/admin/all', { auth: true }),

  createBanner: (data: Record<string, unknown>) =>
    apiRequest<Banner>('/banners', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  updateBanner: (id: string, data: Record<string, unknown>) =>
    apiRequest<Banner>(`/banners/${id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  deleteBanner: (id: string) =>
    apiRequest(`/banners/${id}`, { method: 'DELETE', auth: true }),

  // Reviews
  getReviews: (status?: string) =>
    apiRequest<Review[]>(`/reviews/admin/all${status ? `?status=${status}` : ''}`, {
      auth: true,
    }),

  createReview: (data: Record<string, unknown>) =>
    apiRequest<Review>('/reviews/admin', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  toggleReviewApproval: (id: string, isApproved: boolean) =>
    apiRequest<Review>(`/reviews/${id}/approval`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ isApproved }),
    }),

  deleteReview: (id: string) =>
    apiRequest(`/reviews/${id}`, { method: 'DELETE', auth: true }),

  // Media Library
  getMedia: (search?: string, page = 1) => {
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    qs.set('page', String(page));
    return apiRequest<{ items: MediaItem[]; total: number; page: number; totalPages: number }>(
      `/media?${qs.toString()}`,
      { auth: true }
    );
  },

  uploadMedia: async (files: File[], folder = 'ranive/products', altText = ''): Promise<MediaItem[]> => {
    const form = new FormData();
    files.forEach((f) => form.append('images', f));
    form.append('folder', folder);
    if (altText) form.append('altText', altText);

    const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
    const token = localStorage.getItem('ranive_admin_token') || '';
    const res = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
      credentials: 'include',
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok || payload.success === false) {
      throw new Error(payload.message || 'Image upload failed');
    }
    return payload.items || (Array.isArray(payload.data) ? payload.data : [payload.data]);
  },

  addMediaUrl: (data: { url: string; fileName?: string; altText?: string; folder?: string }) =>
    apiRequest<MediaItem>('/media/url', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(data),
    }),

  deleteMedia: (id: string) =>
    apiRequest(`/media/${id}`, { method: 'DELETE', auth: true }),

  // Settings
  updateSettings: (data: Partial<WebsiteSettings>) =>
    apiRequest<WebsiteSettings>('/settings', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(data),
    }),

  // Inquiries
  getInquiries: () =>
    apiRequest<
      {
        _id: string;
        type: 'newsletter' | 'contact';
        name: string;
        email: string;
        phone: string;
        subject: string;
        message: string;
        createdAt: string;
      }[]
    >('/contact/admin/all', { auth: true }),
};
