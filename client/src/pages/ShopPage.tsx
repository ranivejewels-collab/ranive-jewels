import { Filter, Search, ShoppingBag, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { ProductGridSkeleton } from '../components/common/LoadingSkeleton';
import { SEOHead } from '../components/common/SEOHead';
import { ProductCard } from '../components/storefront/ProductCard';
import { QuickViewModal } from '../components/storefront/QuickViewModal';
import { useStore } from '../context/StoreContext';
import { publicApi } from '../services/publicApi';
import { ColorVariant, Product } from '../types';

interface ShopPageProps {
  mode?: 'all' | 'category' | 'new-arrivals' | 'best-sellers';
}

export function ShopPage({ mode = 'all' }: ShopPageProps) {
  const { slug: routeCategorySlug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [availableColors, setAvailableColors] = useState<ColorVariant[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const selectedCategorySlug =
    mode === 'category'
      ? routeCategorySlug || ''
      : searchParams.get('category') || '';
  const selectedSubCategorySlug = searchParams.get('subCategory') || '';
  const searchQuery = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const selectedColor = searchParams.get('color') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategorySlug),
    [categories, selectedCategorySlug]
  );

  const subcategories = useMemo(
    () => activeCategoryObj?.subcategories || [],
    [activeCategoryObj]
  );

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    publicApi
      .getProducts({
        page,
        limit: 12,
        search: searchQuery || undefined,
        category: selectedCategorySlug || undefined,
        subCategory: selectedSubCategorySlug || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        color: selectedColor || undefined,
        inStock: inStockOnly || undefined,
        isNewArrival: mode === 'new-arrivals' || undefined,
        isBestSeller: mode === 'best-sellers' || undefined,
        sort,
      })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.items);
        setTotal(res.total);
        setTotalPages(Math.max(1, res.totalPages));
        setAvailableColors(res.availableColors || []);
      })
      .catch(() => {
        if (!cancelled) {
          setProducts([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    page,
    searchQuery,
    selectedCategorySlug,
    selectedSubCategorySlug,
    minPrice,
    maxPrice,
    selectedColor,
    inStockOnly,
    sort,
    mode,
  ]);

  const pageTitle =
    mode === 'new-arrivals'
      ? 'New Arrivals'
      : mode === 'best-sellers'
      ? 'Best Sellers'
      : activeCategoryObj?.name || 'Shop All';

  const pageDescription =
    activeCategoryObj?.description ||
    'Browse the RANIVE collection of jewellery, watches, handbags, purses & wallets, and fashion accessories.';

  const filterPanel = (
    <div className="space-y-6">
      {/* Search inside filters */}
      <div>
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-luxury text-ranive-text">
          Search
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ranive-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => updateParam('search', e.target.value)}
            placeholder="Name or SKU..."
            className="input-luxury pl-9"
          />
        </div>
      </div>

      {/* Main Category */}
      {mode !== 'category' && (
        <div>
          <label className="mb-2 block text-[11px] font-semibold uppercase tracking-luxury text-ranive-text">
            Category
          </label>
          <select
            value={selectedCategorySlug}
            onChange={(e) => {
              const next = new URLSearchParams(searchParams);
              if (e.target.value) next.set('category', e.target.value);
              else next.delete('category');
              next.delete('subCategory');
              next.delete('page');
              setSearchParams(next);
            }}
            className="input-luxury"
          >
            <option value="">All Categories</option>
            {categories
              .filter((c) => c.isActive)
              .map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
          </select>
        </div>
      )}

      {/* Subcategories */}
      {subcategories.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-luxury text-ranive-text">
            Subcategory
          </p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => updateParam('subCategory', '')}
              className={`block w-full text-left text-xs py-1 ${
                !selectedSubCategorySlug
                  ? 'font-semibold text-ranive-primary'
                  : 'text-ranive-muted hover:text-ranive-text'
              }`}
            >
              All {activeCategoryObj?.name}
            </button>
            {subcategories.map((sub) => (
              <button
                key={sub._id}
                type="button"
                onClick={() => updateParam('subCategory', sub.slug)}
                className={`block w-full text-left text-xs py-1 ${
                  selectedSubCategorySlug === sub.slug
                    ? 'font-semibold text-ranive-primary'
                    : 'text-ranive-muted hover:text-ranive-text'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-luxury text-ranive-text">
          Price Range (₹)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => updateParam('minPrice', e.target.value)}
            placeholder="Min"
            className="input-luxury px-3"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => updateParam('maxPrice', e.target.value)}
            placeholder="Max"
            className="input-luxury px-3"
          />
        </div>
      </div>

      {/* Colour Filter */}
      {availableColors.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-luxury text-ranive-text">
            Colour
          </p>
          <div className="flex flex-wrap gap-2">
            {availableColors.map((col) => (
              <button
                key={col.name}
                type="button"
                onClick={() =>
                  updateParam('color', selectedColor === col.name ? '' : col.name)
                }
                className={`flex items-center gap-1.5 border px-2.5 py-1 text-xs ${
                  selectedColor === col.name
                    ? 'border-ranive-primary bg-ranive-cream font-medium text-ranive-primary'
                    : 'border-ranive-border bg-white text-ranive-text'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: col.hex || '#7E5736' }}
                />
                {col.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Availability */}
      <div>
        <label className="flex cursor-pointer items-center gap-2.5 text-xs text-ranive-text">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '')}
            className="h-4 w-4 accent-ranive-primary"
          />
          In Stock Only
        </label>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        className="w-full border border-ranive-border py-2 text-xs uppercase tracking-wider text-ranive-muted hover:border-ranive-primary hover:text-ranive-primary"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <>
      <SEOHead title={pageTitle} description={pageDescription} />

      <section className="border-b border-ranive-border bg-ranive-cream/50 py-10 sm:py-14">
        <div className="ranive-container">
          <p className="section-eyebrow">RANIVE Catalogue</p>
          <h1 className="mt-1.5 font-serif text-3xl font-normal text-ranive-text sm:text-5xl">
            {pageTitle}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm text-ranive-muted">{pageDescription}</p>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="ranive-container">
          {/* Top Bar */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-ranive-border pb-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 border border-ranive-border bg-white px-4 py-2 text-xs font-medium uppercase tracking-wider text-ranive-text lg:hidden"
              >
                <Filter className="h-3.5 w-3.5" />
                Filters
              </button>
              <p className="text-xs uppercase tracking-wider text-ranive-muted">
                Showing {products.length} of {total} {total === 1 ? 'piece' : 'pieces'}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="sort-select" className="text-xs text-ranive-muted">
                Sort by
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="border border-ranive-border bg-white px-3 py-2 text-xs text-ranive-text focus:border-ranive-primary focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="discount">Highest Discount</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Desktop Filter Sidebar */}
            <aside className="hidden lg:col-span-3 lg:block">{filterPanel}</aside>

            {/* Product Grid */}
            <div className="lg:col-span-9">
              {loading ? (
                <ProductGridSkeleton count={8} />
              ) : products.length === 0 ? (
                <EmptyState
                  icon={<ShoppingBag className="h-10 w-10" />}
                  title="No Pieces Match Your Selection"
                  description="Try clearing a filter or explore our full curated catalogue."
                  actionLabel="View All Products"
                  onAction={clearFilters}
                />
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3">
                    {products.map((product) => (
                      <ProductCard
                        key={product._id}
                        product={product}
                        onQuickView={setQuickViewProduct}
                      />
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-12 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => updateParam('page', String(page - 1))}
                        className="border border-ranive-border bg-white px-4 py-2 text-xs uppercase tracking-wider text-ranive-text disabled:opacity-40"
                      >
                        Previous
                      </button>
                      <span className="px-3 text-xs text-ranive-muted">
                        Page {page} of {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => updateParam('page', String(page + 1))}
                        className="border border-ranive-border bg-white px-4 py-2 text-xs uppercase tracking-wider text-ranive-text disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-ranive-ivory p-6 overflow-y-auto">
            <div className="mb-6 flex items-center justify-between border-b border-ranive-border pb-4">
              <h2 className="font-serif text-xl text-ranive-text">Filter Catalogue</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
