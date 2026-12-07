const RECENTLY_VIEWED_KEY = 'ranive_recently_viewed_v1';

export interface RecentProductRef {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  regularPrice: number;
  sellingPrice: number;
  discountPercentage: number;
  imageUrl: string;
  categoryName: string;
}

export function getRecentlyViewed(): RecentProductRef[] {
  try {
    const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function pushRecentlyViewed(item: RecentProductRef): void {
  try {
    const existing = getRecentlyViewed().filter((p) => p._id !== item._id);
    const updated = [item, ...existing].slice(0, 8);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}
