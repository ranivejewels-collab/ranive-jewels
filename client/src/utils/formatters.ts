import { Product } from '../types';

export function formatPrice(amount: number, symbol = '₹'): string {
  if (!Number.isFinite(amount)) return `${symbol}0`;
  return `${symbol}${amount.toLocaleString('en-IN')}`;
}

export function getMainProductImage(product: Product): string {
  if (!product.images || product.images.length === 0) return '';
  const main = product.images.find((img) => img.isMain);
  return (main || product.images[0]).url;
}

export function getCategoryName(cat: Product['mainCategory'] | Product['subCategory']): string {
  if (!cat) return '';
  if (typeof cat === 'string') return '';
  return cat.name;
}

export function getStockLabel(product: Product): {
  label: string;
  available: boolean;
  tone: 'emerald' | 'amber' | 'rose';
} {
  if (product.stockQuantity <= 0 || product.stockStatus === 'out_of_stock') {
    return { label: 'Out of Stock', available: false, tone: 'rose' };
  }
  if (product.stockStatus === 'low_stock' || product.stockQuantity <= 5) {
    return { label: `Only ${product.stockQuantity} left`, available: true, tone: 'amber' };
  }
  return { label: 'In Stock', available: true, tone: 'emerald' };
}
