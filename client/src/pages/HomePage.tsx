import { useEffect, useState } from 'react';
import { SEOHead } from '../components/common/SEOHead';
import { CategoryGrid } from '../components/storefront/CategoryGrid';
import { FeaturedCollections } from '../components/storefront/FeaturedCollections';
import { HeroSlider } from '../components/storefront/HeroSlider';
import { InstagramGallery } from '../components/storefront/InstagramGallery';
import { NewsletterSection } from '../components/storefront/NewsletterSection';
import { ProductSection } from '../components/storefront/ProductSection';
import { PromoBanner } from '../components/storefront/PromoBanner';
import { QuickViewModal } from '../components/storefront/QuickViewModal';
import { ReviewsSection } from '../components/storefront/ReviewsSection';
import { useStore } from '../context/StoreContext';
import { publicApi } from '../services/publicApi';
import { Banner, Collection, Product, Review } from '../types';

export function HomePage() {
  const { settings, categories } = useStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const cfg = settings?.homepageConfig;

  useEffect(() => {
    const newLimit = cfg?.newArrivalsLimit || 8;
    const bestLimit = cfg?.bestSellersLimit || 8;
    const trendLimit = cfg?.trendingLimit || 8;

    Promise.all([
      publicApi.getBanners().catch(() => []),
      publicApi.getProducts({ isNewArrival: true, limit: newLimit, sort: 'newest' }).catch(() => null),
      publicApi.getProducts({ isBestSeller: true, limit: bestLimit, sort: 'newest' }).catch(() => null),
      publicApi.getProducts({ limit: trendLimit, sort: 'newest' }).catch(() => null),
      publicApi.getCollections().catch(() => []),
      publicApi.getReviews().catch(() => []),
    ]).then(([bannersRes, newRes, bestRes, trendRes, colRes, revRes]) => {
      setBanners(bannersRes);
      setNewArrivals(newRes?.items || []);
      setBestSellers(bestRes?.items || []);
      setTrending(trendRes?.items || []);
      setCollections(colRes);
      setReviews(revRes);
    });
  }, [cfg?.newArrivalsLimit, cfg?.bestSellersLimit, cfg?.trendingLimit]);

  return (
    <>
      <SEOHead />

      {/* 3. Hero Banner / Slider */}
      {(cfg?.showHero ?? true) && (
        <HeroSlider banners={banners} defaultDuration={cfg?.heroSlideDuration || 5000} />
      )}

      {/* 4. Shop By Category */}
      {(cfg?.showCategories ?? true) && <CategoryGrid categories={categories} />}

      {/* 5. New Arrivals */}
      {(cfg?.showNewArrivals ?? true) && (
        <ProductSection
          eyebrow="Just In"
          title="New Arrivals"
          products={newArrivals}
          viewAllLink="/new-arrivals"
          viewAllLabel="View New Arrivals"
          bgTone="white"
          onQuickView={setQuickViewProduct}
        />
      )}

      {/* 6. Best Sellers */}
      {(cfg?.showBestSellers ?? true) && (
        <ProductSection
          eyebrow="Client Favourites"
          title="Best Sellers"
          products={bestSellers}
          viewAllLink="/best-sellers"
          viewAllLabel="View Best Sellers"
          bgTone="ivory"
          onQuickView={setQuickViewProduct}
        />
      )}

      {/* 7. Featured Collections */}
      {(cfg?.showCollections ?? true) && (
        <FeaturedCollections
          collections={collections}
          onQuickView={setQuickViewProduct}
        />
      )}

      {/* 8. Promotional Banner */}
      {(cfg?.showPromoBanner ?? true) && <PromoBanner banners={banners} />}

      {/* 9. All Products / Trending Products */}
      {(cfg?.showTrending ?? true) && (
        <ProductSection
          eyebrow="Signature Edit"
          title="Trending Pieces"
          products={trending}
          viewAllLink="/shop"
          viewAllLabel="Shop All"
          bgTone="ivory"
          onQuickView={setQuickViewProduct}
        />
      )}

      {/* 10. Customer Reviews */}
      {(cfg?.showReviews ?? true) && <ReviewsSection reviews={reviews} />}

      {/* 11. Instagram Gallery */}
      {(cfg?.showInstagram ?? true) && <InstagramGallery />}

      {/* 12. Newsletter / Contact Section */}
      {(cfg?.showNewsletter ?? true) && <NewsletterSection />}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
