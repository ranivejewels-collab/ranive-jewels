import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  const { settings, categories } = useStore();
  const year = new Date().getFullYear();

  const mainCategories = categories.filter((c) => c.isActive).slice(0, 6);
  const copyright = (settings?.footerContent?.copyrightText || '© {year} RANIVE. All rights reserved.')
    .replace('{year}', String(year));

  return (
    <footer className="border-t border-ranive-border bg-ranive-dark text-ranive-ivory">
      <div className="ranive-container py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm leading-relaxed text-ranive-cream/80">
              {settings?.footerContent?.aboutText ||
                'RANIVE curates contemporary jewellery, watches, bags, and lifestyle accessories with timeless poise.'}
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs uppercase tracking-editorial text-ranive-cream/80">
              {settings?.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Instagram
                </a>
              )}
              {settings?.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Facebook
                </a>
              )}
              {settings?.pinterestUrl && (
                <a
                  href={settings.pinterestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Pinterest
                </a>
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 font-serif text-lg font-medium tracking-wide text-white">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-ranive-cream/80">
              <li>
                <Link to="/shop" className="hover:text-white">
                  Shop All
                </Link>
              </li>
              {mainCategories.map((cat) => (
                <li key={cat._id}>
                  <Link to={`/category/${cat.slug}`} className="hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/new-arrivals" className="hover:text-white">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/best-sellers" className="hover:text-white">
                  Best Sellers
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Info */}
          <div>
            <h3 className="mb-4 font-serif text-lg font-medium tracking-wide text-white">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-ranive-cream/80">
              <li>
                <Link to="/about" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-white">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-white">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/return-exchange-policy" className="hover:text-white">
                  Return &amp; Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-serif text-lg font-medium tracking-wide text-white">
              Concierge
            </h3>
            <ul className="space-y-3 text-sm text-ranive-cream/80">
              {settings?.contactEmail && (
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ranive-cream/70" />
                  <a href={`mailto:${settings.contactEmail}`} className="hover:text-white">
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings?.contactNumber && (
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-ranive-cream/70" />
                  <span>{settings.contactNumber}</span>
                </li>
              )}
              {settings?.businessAddress && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ranive-cream/70" />
                  <span>{settings.businessAddress}</span>
                </li>
              )}
              {settings?.businessHours && (
                <li className="text-xs text-ranive-cream/65">{settings.businessHours}</li>
              )}
              {!settings?.contactEmail && !settings?.contactNumber && !settings?.businessAddress && (
                <li className="text-xs text-ranive-cream/70">
                  Direct purchase inquiries via WhatsApp concierge.
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-ranive-cream/65 sm:flex-row">
          <p>{copyright}</p>
          <p>WhatsApp Concierge Shopping</p>
        </div>
      </div>
    </footer>
  );
}
