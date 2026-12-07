import { ChevronDown, ChevronRight, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useWishlist } from '../../context/WishlistContext';
import { publicApi } from '../../services/publicApi';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { BrandLogo } from '../common/BrandLogo';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const { categories, settings } = useStore();
  const { count } = useWishlist();
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  if (!open) return null;

  const navCategories = categories.filter((c) => c.isActive && c.showInNav);
  const waUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '',
    settings?.whatsappDefaultMessage || 'Hello RANIVE, I would like to inquire.'
  );

  return (
    <div className="fixed inset-0 z-50 flex lg:hidden">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-xs flex-col bg-ranive-ivory shadow-xl">
        <div className="flex items-center justify-between border-b border-ranive-border px-5 py-4">
          <BrandLogo />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ranive-text hover:text-ranive-primary"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-4">
          <ul className="space-y-1">
            <li>
              <Link
                to="/"
                onClick={onClose}
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial text-ranive-text hover:text-ranive-primary"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                to="/shop"
                onClick={onClose}
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial text-ranive-text hover:text-ranive-primary"
              >
                Shop All
              </Link>
            </li>

            {navCategories.map((cat) => {
              const hasSubs = Boolean(cat.subcategories && cat.subcategories.length > 0);
              const isExpanded = expandedCat === cat._id;

              return (
                <li key={cat._id} className="border-t border-ranive-border/60">
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="flex-1 py-2.5 text-sm font-medium uppercase tracking-editorial text-ranive-text hover:text-ranive-primary"
                    >
                      {cat.name}
                    </Link>
                    {hasSubs && (
                      <button
                        type="button"
                        onClick={() => setExpandedCat(isExpanded ? null : cat._id)}
                        className="p-2 text-ranive-muted hover:text-ranive-primary"
                        aria-label={`Toggle ${cat.name} subcategories`}
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                  {hasSubs && isExpanded && (
                    <ul className="mb-2 ml-3 space-y-1 border-l border-ranive-border pl-3">
                      {cat.subcategories!.map((sub) => (
                        <li key={sub._id}>
                          <Link
                            to={`/category/${cat.slug}?subCategory=${sub.slug}`}
                            onClick={onClose}
                            className="block py-1.5 text-xs tracking-wide text-ranive-muted hover:text-ranive-primary"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}

            <li className="border-t border-ranive-border/60">
              <Link
                to="/new-arrivals"
                onClick={onClose}
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial text-ranive-text hover:text-ranive-primary"
              >
                New Arrivals
              </Link>
            </li>
            <li>
              <Link
                to="/best-sellers"
                onClick={onClose}
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial text-ranive-text hover:text-ranive-primary"
              >
                Best Sellers
              </Link>
            </li>
            <li>
              <Link
                to="/wishlist"
                onClick={onClose}
                className="block py-2.5 text-sm font-medium uppercase tracking-editorial text-ranive-text hover:text-ranive-primary"
              >
                Wishlist ({count})
              </Link>
            </li>
            <li className="border-t border-ranive-border/60 pt-2">
              <Link
                to="/about"
                onClick={onClose}
                className="block py-2 text-xs uppercase tracking-editorial text-ranive-muted hover:text-ranive-primary"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                to="/contact"
                onClick={onClose}
                className="block py-2 text-xs uppercase tracking-editorial text-ranive-muted hover:text-ranive-primary"
              >
                Contact Us
              </Link>
            </li>
          </ul>
        </nav>

        {waUrl && (
          <div className="border-t border-ranive-border p-4">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                publicApi.trackWhatsAppClick({
                  type: 'floating',
                  pageUrl: window.location.href,
                });
                onClose();
              }}
              className="btn-primary w-full"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Concierge
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
