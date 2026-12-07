import { Heart, MessageCircle, Minus, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import { publicApi } from '../../services/publicApi';
import { Product } from '../../types';
import {
  formatPrice,
  getCategoryName,
  getMainProductImage,
  getStockLabel,
} from '../../utils/formatters';
import { optimizeImageUrl } from '../../utils/image';
import { buildWhatsAppUrl, formatProductWhatsAppMessage } from '../../utils/whatsapp';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { settings } = useStore();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState('');

  if (!product) return null;

  const symbol = settings?.currency?.symbol || '₹';
  const mainImg = getMainProductImage(product);
  const stock = getStockLabel(product);
  const wishlisted = isInWishlist(product._id);

  const hasColors = product.colorVariants && product.colorVariants.length > 0;
  const hasSizes = product.sizeVariants && product.sizeVariants.length > 0;

  const handleWhatsAppInquiry = () => {
    if (hasColors && !selectedColor) {
      setValidationError('Please select a colour before sending your inquiry.');
      return;
    }
    if (hasSizes && !selectedSize) {
      setValidationError('Please select a size before sending your inquiry.');
      return;
    }
    setValidationError('');

    const productUrl = `${window.location.origin}/product/${product.slug}`;
    const message = formatProductWhatsAppMessage(settings, {
      productName: product.name,
      productSKU: product.sku,
      sellingPrice: product.sellingPrice,
      selectedColour: selectedColor || 'Standard',
      selectedSize: selectedSize || 'Standard',
      quantity,
      productURL: productUrl,
    });

    const url = buildWhatsAppUrl(settings?.whatsappNumber || '', message);
    if (!url) {
      showToast('WhatsApp concierge number is not configured yet.', 'error');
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

    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="relative grid max-h-[90vh] w-full max-w-3xl grid-cols-1 overflow-y-auto bg-white md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center bg-white/90 text-ranive-text hover:text-ranive-primary"
          aria-label="Close quick view"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="aspect-[3/4] w-full bg-ranive-cream">
          {mainImg ? (
            <img
              src={optimizeImageUrl(mainImg, 800)}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-serif text-xl text-ranive-muted">
              RANIVE
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-[11px] uppercase tracking-luxury text-ranive-muted">
              {getCategoryName(product.mainCategory)} • {product.sku}
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-medium text-ranive-text">
              {product.name}
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="text-lg font-semibold text-ranive-text">
                {product.sellingPrice > 0
                  ? formatPrice(product.sellingPrice, symbol)
                  : 'Price on Inquiry'}
              </span>
              {product.regularPrice > product.sellingPrice && product.sellingPrice > 0 && (
                <>
                  <span className="text-sm text-ranive-muted line-through">
                    {formatPrice(product.regularPrice, symbol)}
                  </span>
                  <span className="bg-ranive-cream px-2 py-0.5 text-xs font-medium text-ranive-primary">
                    {product.discountPercentage}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="mt-2 text-xs font-medium text-ranive-muted">{stock.label}</p>

            {product.shortDescription && (
              <p className="mt-3 text-sm leading-relaxed text-ranive-muted">
                {product.shortDescription}
              </p>
            )}

            {hasColors && (
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ranive-text">
                  Colour: <span className="text-ranive-primary">{selectedColor || 'Select'}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colorVariants.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(c.name);
                        setValidationError('');
                      }}
                      className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs ${
                        selectedColor === c.name
                          ? 'border-ranive-primary bg-ranive-ivory font-medium text-ranive-primary'
                          : 'border-ranive-border text-ranive-text hover:border-ranive-primary/60'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex || '#7E5736' }}
                      />
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasSizes && (
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ranive-text">
                  Size: <span className="text-ranive-primary">{selectedSize || 'Select'}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizeVariants.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSelectedSize(s);
                        setValidationError('');
                      }}
                      className={`border px-3 py-1.5 text-xs ${
                        selectedSize === s
                          ? 'border-ranive-primary bg-ranive-primary text-white'
                          : 'border-ranive-border text-ranive-text hover:border-ranive-primary'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-wider text-ranive-text">
                Qty
              </span>
              <div className="inline-flex items-center border border-ranive-border">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-ranive-text hover:bg-ranive-ivory"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="p-2 text-ranive-text hover:bg-ranive-ivory"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {validationError && (
              <p className="mt-3 text-xs font-medium text-rose-600">{validationError}</p>
            )}
          </div>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={handleWhatsAppInquiry}
              className="btn-primary w-full"
            >
              <MessageCircle className="h-4 w-4" />
              Order via WhatsApp
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const added = toggleWishlist(product, { selectedColor, selectedSize });
                  showToast(
                    added ? 'Added to wishlist' : 'Removed from wishlist',
                    'info'
                  );
                }}
                className="btn-outline w-full px-3"
              >
                <Heart className={`h-4 w-4 ${wishlisted ? 'fill-ranive-primary' : ''}`} />
                {wishlisted ? 'Saved' : 'Wishlist'}
              </button>
              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="btn-outline w-full px-3 text-center"
              >
                Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
