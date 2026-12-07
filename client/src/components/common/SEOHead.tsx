import { useEffect } from 'react';
import { useStore } from '../../context/StoreContext';

interface SEOHeadProps {
  title?: string;
  description?: string;
  image?: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown>;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SEOHead({
  title,
  description,
  image,
  canonicalPath,
  jsonLd,
}: SEOHeadProps) {
  const { settings } = useStore();

  useEffect(() => {
    const siteName = settings?.websiteName || 'RANIVE';
    const resolvedTitle = title
      ? `${title} | ${siteName}`
      : settings?.seoDefaults?.title || `${siteName} — Curated Fashion & Lifestyle`;
    const resolvedDesc =
      description ||
      settings?.seoDefaults?.description ||
      'Explore curated jewellery, watches, bags, purses & wallets at RANIVE.';
    const resolvedImg = image || settings?.seoDefaults?.ogImage || settings?.logoUrl || '';
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${canonicalPath ?? window.location.pathname}`;

    document.title = resolvedTitle;
    setMetaTag('name', 'description', resolvedDesc);
    setMetaTag('property', 'og:title', resolvedTitle);
    setMetaTag('property', 'og:description', resolvedDesc);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:type', jsonLd ? 'product' : 'website');
    if (resolvedImg) {
      setMetaTag('property', 'og:image', resolvedImg);
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const existingLd = document.getElementById('ranive-json-ld');
    if (jsonLd) {
      const script = existingLd || document.createElement('script');
      script.id = 'ranive-json-ld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingLd) document.head.appendChild(script);
    } else if (existingLd) {
      existingLd.remove();
    }
  }, [title, description, image, canonicalPath, jsonLd, settings]);

  return null;
}
