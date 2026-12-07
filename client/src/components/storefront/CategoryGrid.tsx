import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryNode } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

interface CategoryGridProps {
  categories: CategoryNode[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
  const visible = categories.filter((c) => c.isActive && c.showOnHome);
  if (visible.length === 0) return null;

  return (
    <section className="py-16 lg:py-20">
      <div className="ranive-container">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-eyebrow">Curated Categories</p>
            <h2 className="section-heading mt-1.5">Shop By Category</h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-luxury text-ranive-primary hover:text-ranive-dark"
          >
            Explore All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group relative flex flex-col overflow-hidden border border-ranive-border bg-white transition-colors hover:border-ranive-primary"
            >
              <div className="aspect-[4/5] w-full overflow-hidden bg-ranive-cream">
                {cat.imageUrl ? (
                  <img
                    src={optimizeImageUrl(cat.imageUrl, 700)}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-ranive-cream px-4 text-center">
                    <span className="font-serif text-2xl text-ranive-primary">
                      {cat.name}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between px-4 py-3.5">
                <div>
                  <h3 className="font-serif text-lg font-medium text-ranive-text group-hover:text-ranive-primary">
                    {cat.name}
                  </h3>
                  {cat.subcategories && cat.subcategories.length > 0 && (
                    <p className="text-[11px] text-ranive-muted">
                      {cat.subcategories.length} styles
                    </p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-ranive-muted transition-transform group-hover:translate-x-1 group-hover:text-ranive-primary" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
