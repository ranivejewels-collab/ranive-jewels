import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { publicApi } from '../services/publicApi';
import { CategoryNode, WebsiteSettings } from '../types';

interface StoreContextValue {
  settings: WebsiteSettings | null;
  categories: CategoryNode[];
  loading: boolean;
  error: string | null;
  refreshStoreData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshStoreData = useCallback(async () => {
    try {
      setError(null);
      const [settingsRes, categoriesRes] = await Promise.all([
        publicApi.getSettings(),
        publicApi.getCategories(),
      ]);
      setSettings(settingsRes);
      setCategories(categoriesRes);

      if (settingsRes.faviconUrl) {
        let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
        if (!link) {
          link = document.createElement('link');
          link.rel = 'icon';
          document.head.appendChild(link);
        }
        link.href = settingsRes.faviconUrl;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load store configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  return (
    <StoreContext.Provider
      value={{ settings, categories, loading, error, refreshStoreData }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
