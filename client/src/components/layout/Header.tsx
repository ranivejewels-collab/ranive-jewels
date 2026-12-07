import { Heart, Menu, Search, X } from 'lucide-react';
import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { useWishlist } from '../../context/WishlistContext';
import { BrandLogo } from '../common/BrandLogo';
import { MobileMenu } from './MobileMenu';

export function Header() {
  const { categories } = useStore();
  const { count } = useWishlist();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [hoveredCat, setHoveredCat] = useState<string | null>(null);

  const navCategories = categories.filter((c) => c.isActive && c.showInNav);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
    setSearchOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ranive-border bg-ranive-ivory/95 backdrop-blur-sm">
        <div className="ranive-container">
          <div className="flex h-16 items-center justify-between gap-4 lg:h-20">
            {/* Mobile Menu Trigger */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="p-2 -ml-2 text-ranive-text hover:text-ranive-primary"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>

            {/* Brand Logo */}
            <Link to="/" className="shrink-0" aria-label="RANIVE Home">
              <BrandLogo className="!h-10 !w-[96px] !max-w-none lg:!h-[56px] lg:!w-[120px]" />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center gap-6 xl:gap-8 lg:flex" aria-label="Main navigation">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `text-[12px] font-medium uppercase tracking-editorial transition-colors ${
                    isActive
                      ? 'text-ranive-primary'
                      : 'text-ranive-text hover:text-ranive-primary'
                  }`
                }
              >
                Home
              </NavLink>

              <NavLink
                to="/shop"
                className={({ isActive }) =>
                  `text-[12px] font-medium uppercase tracking-editorial transition-colors ${
                    isActive
                      ? 'text-ranive-primary'
                      : 'text-ranive-text hover:text-ranive-primary'
                  }`
                }
              >
                Shop
              </NavLink>

              {navCategories.map((cat) => {
                const hasSubs = Boolean(cat.subcategories && cat.subcategories.length > 0);
                return (
                  <div
                    key={cat._id}
                    className="relative py-2"
                    onMouseEnter={() => setHoveredCat(cat._id)}
                    onMouseLeave={() => setHoveredCat(null)}
                  >
                    <NavLink
                      to={`/category/${cat.slug}`}
                      className={({ isActive }) =>
                        `whitespace-nowrap text-[12px] font-medium uppercase tracking-editorial transition-colors ${
                          isActive
                            ? 'text-ranive-primary'
                            : 'text-ranive-text hover:text-ranive-primary'
                        }`
                      }
                    >
                      {cat.name}
                    </NavLink>

                    {hasSubs && hoveredCat === cat._id && (
                      <div className="absolute left-0 top-full z-40 min-w-[210px] border border-ranive-border bg-white py-3 shadow-sm animate-fadeIn">
                        <Link
                          to={`/category/${cat.slug}`}
                          className="block px-5 py-1.5 text-xs font-medium uppercase tracking-wider text-ranive-primary hover:bg-ranive-ivory"
                        >
                          All {cat.name}
                        </Link>
                        <div className="my-1.5 border-t border-ranive-border/60" />
                        {cat.subcategories!.map((sub) => (
                          <Link
                            key={sub._id}
                            to={`/category/${cat.slug}?subCategory=${sub.slug}`}
                            className="block px-5 py-1.5 text-xs text-ranive-text transition-colors hover:bg-ranive-ivory hover:text-ranive-primary"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <NavLink
                to="/new-arrivals"
                className={({ isActive }) =>
                  `whitespace-nowrap text-[12px] font-medium uppercase tracking-editorial transition-colors ${
                    isActive
                      ? 'text-ranive-primary'
                      : 'text-ranive-text hover:text-ranive-primary'
                  }`
                }
              >
                New Arrivals
              </NavLink>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                className="p-2 text-ranive-text transition-colors hover:text-ranive-primary"
                aria-label="Search products"
              >
                {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
              </button>

              <Link
                to="/wishlist"
                className="relative p-2 text-ranive-text transition-colors hover:text-ranive-primary"
                aria-label={`Wishlist (${count} items)`}
              >
                <Heart className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-ranive-primary px-1 text-[10px] font-medium text-white">
                    {count}
                  </span>
                )}
              </Link>
            </div>
          </div>

          {/* Mobile Compact Search Bar */}
          <form onSubmit={handleSearchSubmit} className="pb-3 lg:hidden">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-ranive-muted" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search jewellery, watches, bags..."
                className="w-full border border-ranive-border bg-white py-2 pl-10 pr-4 text-sm text-ranive-text placeholder:text-ranive-muted focus:border-ranive-primary focus:outline-none"
              />
            </div>
          </form>
        </div>

        {/* Desktop Expandable Search Bar */}
        {searchOpen && (
          <div className="hidden border-t border-ranive-border bg-white py-4 lg:block animate-fadeIn">
            <div className="ranive-container">
              <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-3">
                <input
                  type="search"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search RANIVE by product name, SKU, or style..."
                  className="input-luxury flex-1"
                />
                <button type="submit" className="btn-primary">
                  Search
                </button>
              </form>
            </div>
          </div>
        )}
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
