import { Eye, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import { Product } from '../../types';
import {
  formatPrice,
  getCategoryName,
  getMainProductImage,
} from '../../utils/formatters';
import { optimizeImageUrl } from '../../utils/image';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { settings } = useStore();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const symbol = settings?.currency?.symbol || '₹';
  const mainImage = getMainProductImage(product);
  const categoryLabel = getCategoryName(product.mainCategory);
  const wishlisted = isInWishlist(product._id);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    showToast(
      added ? `${product.name} added to wishlist` : `${product.name} removed from wishlist`,
      'info'
    );
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-ranive-cream">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          {mainImage ? (
            <img
              src={optimizeImageUrl(mainImage, 700)}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-ranive-cream px-4 text-center">
              <span className="font-serif text-lg tracking-widest text-ranive-muted">
                RANIVE
              </span>
            </div>
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.discountPercentage > 0 && (
            <span className="bg-ranive-primary px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              -{product.discountPercentage}%
            </span>
          )}
          {product.isNewArrival && (
            <span className="bg-ranive-dark px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
              New
            </span>
          )}
          {product.isBestSeller && (
            <span className="bg-white/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-ranive-text">
              Best Seller
            </span>
          )}
        </div>

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ranive-text transition-colors hover:bg-white hover:text-ranive-primary"
        >
          <Heart
            className={`h-4 w-4 ${wishlisted ? 'fill-ranive-primary text-ranive-primary' : ''}`}
          />
        </button>

        {/* Quick View Bar */}
        {onQuickView && (
          <div className="absolute inset-x-0 bottom-0 translate-y-full bg-white/95 p-2.5 transition-transform duration-200 group-hover:translate-y-0">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onQuickView(product);
              }}
              className="flex w-full items-center justify-center gap-1.5 border border-ranive-border py-2 text-[11px] font-medium uppercase tracking-luxury text-ranive-text transition-colors hover:border-ranive-primary hover:text-ranive-primary"
            >
              <Eye className="h-3.5 w-3.5" />
              Quick View
            </button>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="mt-3.5 flex flex-1 flex-col">
        {categoryLabel && (
          <p className="text-[11px] uppercase tracking-editorial text-ranive-muted">
            {categoryLabel}
          </p>
        )}
        <Link
          to={`/product/${product.slug}`}
          className="mt-1 font-serif text-lg font-medium leading-snug text-ranive-text transition-colors hover:text-ranive-primary"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold text-ranive-text">
            {product.sellingPrice > 0
              ? formatPrice(product.sellingPrice, symbol)
              : 'Price on Inquiry'}
          </span>
          {product.regularPrice > product.sellingPrice && product.sellingPrice > 0 && (
            <span className="text-xs text-ranive-muted line-through">
              {formatPrice(product.regularPrice, symbol)}
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-3 inline-block text-[11px] font-medium uppercase tracking-luxury text-ranive-primary hover:text-ranive-dark"
        >
          View Details →
        </Link>
      </div>
    </article>
  );
}
