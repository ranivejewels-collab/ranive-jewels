import {
  Banner,
  CategoryNode,
  Collection,
  PaginatedProducts,
  Product,
  Review,
  WebsiteSettings,
} from '../types';
import { apiRequest } from './api';

export const publicApi = {
  getSettings: () => apiRequest<WebsiteSettings>('/settings'),

  getCategories: () => apiRequest<CategoryNode[]>('/categories'),

  getCategoryBySlug: (slug: string) =>
    apiRequest<CategoryNode>(`/categories/slug/${encodeURIComponent(slug)}`),

  getProducts: (params: Record<string, string | number | boolean | undefined> = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== false) {
        qs.set(k, String(v));
      }
    }
    const query = qs.toString();
    return apiRequest<PaginatedProducts>(`/products${query ? `?${query}` : ''}`);
  },

  getProductBySlug: (slug: string) =>
    apiRequest<{ product: Product; related: Product[]; similar: Product[] }>(
      `/products/slug/${encodeURIComponent(slug)}`
    ),

  getCollections: () => apiRequest<Collection[]>('/collections'),

  getBanners: (type?: 'hero' | 'promotional') =>
    apiRequest<Banner[]>(`/banners${type ? `?type=${type}` : ''}`),

  getReviews: (productId?: string) =>
    apiRequest<Review[]>(`/reviews${productId ? `?productId=${productId}` : ''}`),

  submitReview: (data: {
    customerName: string;
    rating: number;
    reviewText: string;
    product?: string | null;
    location?: string;
  }) =>
    apiRequest<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  trackWhatsAppClick: (data: {
    type: 'product' | 'wishlist' | 'floating' | 'contact';
    productId?: string | null;
    productName?: string;
    productSku?: string;
    selectedColor?: string;
    selectedSize?: string;
    quantity?: number;
    pageUrl?: string;
  }) =>
    apiRequest<{ tracked: boolean }>('/analytics/whatsapp-click', {
      method: 'POST',
      body: JSON.stringify(data),
    }).catch(() => ({ tracked: false })),

  subscribeNewsletter: (email: string, name?: string) =>
    apiRequest<{ message?: string }>('/contact/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email, name }),
    }),

  submitContactInquiry: (data: {
    name: string;
    email: string;
    phone?: string;
    subject?: string;
    message: string;
  }) =>
    apiRequest<{ message?: string }>('/contact/inquiry', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
