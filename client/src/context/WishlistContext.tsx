import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Product, WishlistItem } from '../types';
import { getCategoryName, getMainProductImage } from '../utils/formatters';

const WISHLIST_STORAGE_KEY = 'ranive_wishlist_v1';

interface WishlistContextValue {
  items: WishlistItem[];
  count: number;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (
    product: Product,
    options?: { selectedColor?: string; selectedSize?: string }
  ) => boolean;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  const isInWishlist = useCallback(
    (productId: string) => items.some((i) => i._id === productId),
    [items]
  );

  const toggleWishlist = useCallback(
    (
      product: Product,
      options?: { selectedColor?: string; selectedSize?: string }
    ): boolean => {
      const exists = items.some((i) => i._id === product._id);
      if (exists) {
        setItems((prev) => prev.filter((i) => i._id !== product._id));
        return false;
      }

      const entry: WishlistItem = {
        _id: product._id,
        name: product.name,
        sku: product.sku,
        slug: product.slug,
        regularPrice: product.regularPrice,
        sellingPrice: product.sellingPrice,
        discountPercentage: product.discountPercentage,
        imageUrl: getMainProductImage(product),
        categoryName: getCategoryName(product.mainCategory),
        selectedColor: options?.selectedColor,
        selectedSize: options?.selectedSize,
      };
      setItems((prev) => [entry, ...prev]);
      return true;
    },
    [items]
  );

  const removeFromWishlist = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i._id !== productId));
  }, []);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        items,
        count: items.length,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
