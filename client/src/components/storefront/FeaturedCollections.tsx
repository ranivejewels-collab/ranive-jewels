import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Collection, Product } from '../../types';
import { optimizeImageUrl } from '../../utils/image';
import { ProductCard } from './ProductCard';

interface FeaturedCollectionsProps {
  collections: Collection[];
  onQuickView?: (product: Product) => void;
}

export function FeaturedCollections({
  collections,
  onQuickView,
}: FeaturedCollectionsProps) {
  const active = collections.filter(
    (c) => c.isActive && ((c.products && c.products.length > 0) || c.imageUrl)
  );
  if (active.length === 0) return null;

  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="ranive-container space-y-14">
        {active.map((col) => (
          <div key={col._id} className="space-y-8">
            <div className="grid grid-cols-1 items-center gap-8 border border-ranive-border bg-ranive-ivory p-6 sm:p-10 lg:grid-cols-12">
              {col.imageUrl && (
                <div className="aspect-[16/10] overflow-hidden bg-ranive-cream lg:col-span-5">
                  <img
                    src={optimizeImageUrl(col.imageUrl, 900)}
                    alt={col.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className={col.imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'}>
                <p className="section-eyebrow">Featured Collection</p>
                <h2 className="section-heading mt-1.5">{col.name}</h2>
                {col.description && (
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ranive-muted">
                    {col.description}
                  </p>
                )}
                <div className="mt-6">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-luxury text-ranive-primary hover:text-ranive-dark"
                  >
                    Explore Catalogue <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {col.products && col.products.length > 0 && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {col.products.slice(0, 4).map((prod) => (
                  <ProductCard key={prod._id} product={prod} onQuickView={onQuickView} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
