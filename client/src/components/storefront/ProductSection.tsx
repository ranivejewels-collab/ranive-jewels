import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { ProductCard } from './ProductCard';

interface ProductSectionProps {
  eyebrow: string;
  title: string;
  products: Product[];
  viewAllLink: string;
  viewAllLabel?: string;
  bgTone?: 'ivory' | 'white' | 'cream';
  onQuickView?: (product: Product) => void;
}

export function ProductSection({
  eyebrow,
  title,
  products,
  viewAllLink,
  viewAllLabel = 'View All',
  bgTone = 'ivory',
  onQuickView,
}: ProductSectionProps) {
  if (!products || products.length === 0) return null;

  const bgClass =
    bgTone === 'white'
      ? 'bg-white'
      : bgTone === 'cream'
      ? 'bg-ranive-cream/60'
      : 'bg-ranive-ivory';

  return (
    <section className={`${bgClass} py-16 lg:py-20`}>
      <div className="ranive-container">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-eyebrow">{eyebrow}</p>
            <h2 className="section-heading mt-1.5">{title}</h2>
          </div>
          <Link
            to={viewAllLink}
            className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-luxury text-ranive-primary hover:text-ranive-dark"
          >
            {viewAllLabel} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} onQuickView={onQuickView} />
          ))}
        </div>
      </div>
    </section>
  );
}
