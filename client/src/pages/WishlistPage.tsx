import { Heart, MessageCircle, Share2, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/common/EmptyState';
import { SEOHead } from '../components/common/SEOHead';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { useWishlist } from '../context/WishlistContext';
import { publicApi } from '../services/publicApi';
import { formatPrice } from '../utils/formatters';
import { optimizeImageUrl } from '../utils/image';
import { buildWhatsAppUrl, formatWishlistWhatsAppMessage } from '../utils/whatsapp';

export function WishlistPage() {
  const { settings } = useStore();
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { showToast } = useToast();

  const symbol = settings?.currency?.symbol || '₹';

  const handleWishlistWhatsApp = () => {
    const message = formatWishlistWhatsAppMessage(
      settings,
      items,
      window.location.origin
    );
    const url = buildWhatsAppUrl(settings?.whatsappNumber || '', message);
    if (!url) {
      showToast('WhatsApp number is not configured yet.', 'error');
      return;
    }

    publicApi.trackWhatsAppClick({
      type: 'wishlist',
      quantity: items.length,
      pageUrl: window.location.href,
    });

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShareWishlist = async () => {
    const summary = items
      .map((i) => `• ${i.name} (${window.location.origin}/product/${i.slug})`)
      .join('\n');
    const text = `My RANIVE Wishlist:\n${summary}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'My RANIVE Wishlist', text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Wishlist copied to clipboard.', 'success');
    } catch {
      showToast('Unable to share wishlist.', 'error');
    }
  };

  return (
    <>
      <SEOHead title="Wishlist" description="Your saved RANIVE pieces." />

      <section className="border-b border-ranive-border bg-ranive-cream/50 py-10 sm:py-14">
        <div className="ranive-container flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-eyebrow">Saved Selection</p>
            <h1 className="mt-1.5 font-serif text-3xl font-normal text-ranive-text sm:text-5xl">
              My Wishlist ({items.length})
            </h1>
          </div>
          {items.length > 0 && (
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleShareWishlist} className="btn-outline">
                <Share2 className="h-4 w-4" />
                Share Wishlist
              </button>
              <button
                type="button"
                onClick={handleWishlistWhatsApp}
                className="btn-primary"
              >
                <MessageCircle className="h-4 w-4" />
                Inquire All via WhatsApp
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="ranive-container">
          {items.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-10 w-10" />}
              title="Your Wishlist is Empty"
              description="Save jewellery, watches, bags, and accessories you love to revisit or inquire on WhatsApp."
              actionLabel="Explore Catalogue"
              actionTo="/shop"
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col border border-ranive-border bg-white"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="aspect-[3/4] overflow-hidden bg-ranive-cream"
                    >
                      {item.imageUrl ? (
                        <img
                          src={optimizeImageUrl(item.imageUrl, 600)}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-serif text-ranive-muted">
                          RANIVE
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-ranive-muted">
                          {item.categoryName || 'RANIVE'} • {item.sku}
                        </p>
                        <Link
                          to={`/product/${item.slug}`}
                          className="mt-1 block font-serif text-lg font-medium text-ranive-text hover:text-ranive-primary"
                        >
                          {item.name}
                        </Link>
                        {(item.selectedColor || item.selectedSize) && (
                          <p className="mt-1 text-xs text-ranive-muted">
                            {[item.selectedColor, item.selectedSize].filter(Boolean).join(' / ')}
                          </p>
                        )}
                        <p className="mt-2 text-sm font-semibold text-ranive-text">
                          {item.sellingPrice > 0
                            ? formatPrice(item.sellingPrice, symbol)
                            : 'Price on Inquiry'}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-ranive-border pt-3">
                        <Link
                          to={`/product/${item.slug}`}
                          className="text-xs font-medium uppercase tracking-wider text-ranive-primary hover:text-ranive-dark"
                        >
                          View Details
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromWishlist(item._id)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="p-1.5 text-ranive-muted hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={clearWishlist}
                  className="text-xs uppercase tracking-wider text-ranive-muted hover:text-rose-600"
                >
                  Clear Wishlist
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
