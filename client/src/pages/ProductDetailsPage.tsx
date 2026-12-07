import {
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { SEOHead } from '../components/common/SEOHead';
import { ImageGallery } from '../components/storefront/ImageGallery';
import { ProductCard } from '../components/storefront/ProductCard';
import { QuickViewModal } from '../components/storefront/QuickViewModal';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { publicApi } from '../services/publicApi';
import { Product } from '../types';
import {
  formatPrice,
  getCategoryName,
  getMainProductImage,
  getStockLabel,
} from '../utils/formatters';
import { optimizeImageUrl } from '../utils/image';
import {
  getRecentlyViewed,
  pushRecentlyViewed,
  RecentProductRef,
} from '../utils/storage';
import { buildWhatsAppUrl, formatProductWhatsAppMessage } from '../utils/whatsapp';

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useStore();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentProductRef[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setSelectedColor('');
    setSelectedSize('');
    setQuantity(1);
    setValidationError('');

    publicApi
      .getProductBySlug(slug)
      .then((res) => {
        if (cancelled) return;
        setProduct(res.product);
        setRelated(res.related || []);
        setSimilar(res.similar || []);

        pushRecentlyViewed({
          _id: res.product._id,
          name: res.product.name,
          slug: res.product.slug,
          sku: res.product.sku,
          regularPrice: res.product.regularPrice,
          sellingPrice: res.product.sellingPrice,
          discountPercentage: res.product.discountPercentage,
          imageUrl: getMainProductImage(res.product),
          categoryName: getCategoryName(res.product.mainCategory),
        });
        setRecentlyViewed(
          getRecentlyViewed().filter((item) => item._id !== res.product._id)
        );
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="ranive-container py-14">
        <div className="grid animate-pulse grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[3/4] bg-ranive-cream lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-32 bg-ranive-cream" />
            <div className="h-10 w-3/4 bg-ranive-cream" />
            <div className="h-6 w-44 bg-ranive-cream" />
            <div className="h-28 w-full bg-ranive-cream" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="ranive-container py-20">
        <EmptyState
          title="Product Not Found"
          description="This piece may have been archived or is currently unavailable."
          actionLabel="Return to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const symbol = settings?.currency?.symbol || '₹';
  const stock = getStockLabel(product);
  const wishlisted = isInWishlist(product._id);
  const hasColors = product.colorVariants && product.colorVariants.length > 0;
  const hasSizes = product.sizeVariants && product.sizeVariants.length > 0;
  const mainCategoryName = getCategoryName(product.mainCategory);
  const subCategoryName = getCategoryName(product.subCategory);

  const handleWhatsAppOrder = () => {
    if (hasColors && !selectedColor) {
      setValidationError('Please select a colour option before continuing to WhatsApp.');
      return;
    }
    if (hasSizes && !selectedSize) {
      setValidationError('Please select a size option before continuing to WhatsApp.');
      return;
    }
    setValidationError('');

    const productUrl = window.location.href;
    const message = formatProductWhatsAppMessage(settings, {
      productName: product.name,
      productSKU: product.sku,
      sellingPrice: product.sellingPrice,
      selectedColour: selectedColor || 'Standard',
      selectedSize: selectedSize || 'Standard',
      quantity,
      productURL: productUrl,
    });

    const waUrl = buildWhatsAppUrl(settings?.whatsappNumber || '', message);
    if (!waUrl) {
      showToast('WhatsApp number is not yet configured in Admin Settings.', 'error');
      return;
    }

    publicApi.trackWhatsAppClick({
      type: 'product',
      productId: product._id,
      productName: product.name,
      productSku: product.sku,
      selectedColor,
      selectedSize,
      quantity,
      pageUrl: productUrl,
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShare = async () => {
    const shareData = {
      title: `${product.name} | RANIVE`,
      text: `Discover ${product.name} at RANIVE`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Product link copied to clipboard.', 'success');
    } catch {
      showToast('Unable to copy link.', 'error');
    }
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.shortDescription || product.fullDescription,
    image: product.images.map((i) => i.url),
    brand: { '@type': 'Brand', name: settings?.websiteName || 'RANIVE' },
    offers:
      product.sellingPrice > 0
        ? {
            '@type': 'Offer',
            priceCurrency: settings?.currency?.code || 'INR',
            price: product.sellingPrice,
            availability: stock.available
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
            url: window.location.href,
          }
        : undefined,
  };

  return (
    <>
      <SEOHead
        title={product.seoTitle || product.name}
        description={product.seoDescription || product.shortDescription}
        image={getMainProductImage(product)}
        jsonLd={productJsonLd}
      />

      <section className="py-8 lg:py-14">
        <div className="ranive-container">
          {/* Breadcrumbs */}
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ranive-muted">
            <Link to="/" className="hover:text-ranive-primary">
              Home
            </Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-ranive-primary">
              Shop
            </Link>
            {typeof product.mainCategory === 'object' && product.mainCategory?.slug && (
              <>
                <span>/</span>
                <Link
                  to={`/category/${product.mainCategory.slug}`}
                  className="hover:text-ranive-primary"
                >
                  {mainCategoryName}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-ranive-text">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Gallery */}
            <div className="lg:col-span-6">
              <ImageGallery images={product.images} productName={product.name} />
            </div>

            {/* Right: Details */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-luxury text-ranive-muted">
                <span>{mainCategoryName}</span>
                {subCategoryName && <span>• {subCategoryName}</span>}
                <span>• SKU: {product.sku}</span>
              </div>

              <h1 className="mt-2 font-serif text-3xl font-normal text-ranive-text sm:text-4xl">
                {product.name}
              </h1>

              {/* Pricing */}
              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-semibold text-ranive-text">
                  {product.sellingPrice > 0
                    ? formatPrice(product.sellingPrice, symbol)
                    : 'Price on Inquiry'}
                </span>
                {product.regularPrice > product.sellingPrice && product.sellingPrice > 0 && (
                  <>
                    <span className="text-base text-ranive-muted line-through">
                      {formatPrice(product.regularPrice, symbol)}
                    </span>
                    <span className="bg-ranive-primary px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider text-white">
                      Save {product.discountPercentage}%
                    </span>
                  </>
                )}
              </div>

              {/* Availability */}
              <div className="mt-3 flex items-center gap-2 text-xs font-medium">
                <span
                  className={`h-2 w-2 rounded-full ${
                    stock.tone === 'emerald'
                      ? 'bg-emerald-600'
                      : stock.tone === 'amber'
                      ? 'bg-amber-600'
                      : 'bg-rose-600'
                  }`}
                />
                <span
                  className={
                    stock.tone === 'rose' ? 'text-rose-700' : 'text-ranive-text'
                  }
                >
                  {stock.label}
                </span>
              </div>

              {product.shortDescription && (
                <p className="mt-5 text-sm leading-relaxed text-ranive-muted">
                  {product.shortDescription}
                </p>
              )}

              {/* Colour Variants */}
              {hasColors && (
                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-luxury text-ranive-text">
                    Colour:{' '}
                    <span className="font-normal text-ranive-primary">
                      {selectedColor || 'Choose a colour'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {product.colorVariants.map((c) => {
                      const active = selectedColor === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => {
                            setSelectedColor(c.name);
                            setValidationError('');
                          }}
                          className={`flex items-center gap-2 border px-3.5 py-2 text-xs transition ${
                            active
                              ? 'border-ranive-primary bg-ranive-cream/60 font-medium text-ranive-dark'
                              : 'border-ranive-border bg-white text-ranive-text hover:border-ranive-primary'
                          }`}
                        >
                          <span
                            className="flex h-4 w-4 items-center justify-center rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex || '#7E5736' }}
                          >
                            {active && <Check className="h-2.5 w-2.5 text-white drop-shadow" />}
                          </span>
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Variants */}
              {hasSizes && (
                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-luxury text-ranive-text">
                    Size:{' '}
                    <span className="font-normal text-ranive-primary">
                      {selectedSize || 'Choose a size'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {product.sizeVariants.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setSelectedSize(s);
                          setValidationError('');
                        }}
                        className={`min-w-[48px] border px-3.5 py-2 text-xs transition ${
                          selectedSize === s
                            ? 'border-ranive-primary bg-ranive-primary font-medium text-white'
                            : 'border-ranive-border bg-white text-ranive-text hover:border-ranive-primary'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mt-6 flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-luxury text-ranive-text">
                  Quantity
                </span>
                <div className="inline-flex items-center border border-ranive-border bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-2.5 text-ranive-text hover:bg-ranive-ivory"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="p-2.5 text-ranive-text hover:bg-ranive-ivory"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {validationError && (
                <p className="mt-4 border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
                  {validationError}
                </p>
              )}

              {/* Primary Actions */}
              <div className="mt-7 space-y-3">
                <button
                  type="button"
                  onClick={handleWhatsAppOrder}
                  className="btn-primary w-full py-4"
                >
                  <MessageCircle className="h-4 w-4" />
                  Inquire &amp; Order on WhatsApp
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const added = toggleWishlist(product, {
                        selectedColor,
                        selectedSize,
                      });
                      showToast(
                        added ? 'Added to wishlist' : 'Removed from wishlist',
                        'info'
                      );
                    }}
                    className="btn-outline w-full"
                  >
                    <Heart className={`h-4 w-4 ${wishlisted ? 'fill-ranive-primary' : ''}`} />
                    {wishlisted ? 'Wishlisted' : 'Add to Wishlist'}
                  </button>

                  <button type="button" onClick={handleShare} className="btn-outline w-full">
                    <Share2 className="h-4 w-4" />
                    Share Piece
                  </button>
                </div>
              </div>

              <p className="mt-4 flex items-center gap-2 text-xs text-ranive-muted">
                <ShieldCheck className="h-4 w-4 shrink-0 text-ranive-primary" />
                Orders are personally confirmed by the RANIVE concierge team on WhatsApp after availability verification.
              </p>

              {/* Product Full Information */}
              {product.fullDescription && (
                <div className="mt-8 border-t border-ranive-border pt-6">
                  <h2 className="font-serif text-xl text-ranive-text">Product Information</h2>
                  <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ranive-muted">
                    {product.fullDescription}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-20 border-t border-ranive-border pt-14">
              <p className="section-eyebrow">Curated Pairings</p>
              <h2 className="section-heading mt-1 mb-8">Related Products</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {related.map((p) => (
                  <ProductCard
                    key={p._id}
                    product={p}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Similar Products */}
          {similar.length > 0 && (
            <div className="mt-16 border-t border-ranive-border pt-14">
              <p className="section-eyebrow">You May Also Admire</p>
              <h2 className="section-heading mt-1 mb-8">Similar Pieces</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {similar.map((p) => (
                  <ProductCard
                    key={p._id}
                    product={p}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Recently Viewed */}
          {recentlyViewed.length > 0 && (
            <div className="mt-16 border-t border-ranive-border pt-14">
              <p className="section-eyebrow">Browsing History</p>
              <h2 className="section-heading mt-1 mb-8">Recently Viewed</h2>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {recentlyViewed.slice(0, 4).map((item) => (
                  <Link key={item._id} to={`/product/${item.slug}`} className="group block">
                    <div className="aspect-[3/4] overflow-hidden bg-ranive-cream">
                      {item.imageUrl ? (
                        <img
                          src={optimizeImageUrl(item.imageUrl, 500)}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-serif text-ranive-muted">
                          RANIVE
                        </div>
                      )}
                    </div>
                    <h3 className="mt-3 font-serif text-lg text-ranive-text group-hover:text-ranive-primary">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-ranive-text">
                      {item.sellingPrice > 0
                        ? formatPrice(item.sellingPrice, symbol)
                        : 'Price on Inquiry'}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
