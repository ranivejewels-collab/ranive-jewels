import {
  BarChart3,
  ExternalLink,
  FolderTree,
  Globe,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  SearchCode,
  Settings,
  Sparkles,
  UserCog,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/subcategories', label: 'Subcategories', icon: Layers },
  { to: '/admin/collections', label: 'Collections', icon: Sparkles },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/homepage', label: 'Homepage Management', icon: Home },
  { to: '/admin/banners', label: 'Banners', icon: Globe },
  { to: '/admin/reviews', label: 'Customer Reviews', icon: MessageSquareQuote },
  { to: '/admin/analytics', label: 'Inquiry Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/seo', label: 'SEO Settings', icon: SearchCode },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
];

export function AdminLayout() {
  const { admin, loading, isAuthenticated, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ranive-ivory text-sm text-ranive-muted">
        Verifying admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navContent = (
    <div className="flex h-full flex-col bg-ranive-dark text-ranive-ivory">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link to="/admin" className="block">
          <BrandLogo variant="light" />
          <p className="mt-1 text-[10px] uppercase tracking-luxury text-ranive-cream/70">
            Admin Studio
          </p>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="text-ranive-cream lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded px-3.5 py-2.5 text-xs font-medium tracking-wide transition-colors ${
                  isActive
                    ? 'bg-ranive-primary text-white'
                    : 'text-ranive-cream/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-3 rounded px-3.5 py-2 text-xs text-ranive-cream/80 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          <span>View Storefront</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded px-3.5 py-2 text-xs text-rose-200 hover:bg-rose-950/50 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-ranive-ivory text-ranive-text">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ranive-border bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-ranive-text lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium uppercase tracking-luxury text-ranive-muted">
              RANIVE Management Console
            </span>
          </div>

          <div className="text-right text-xs">
            <p className="font-semibold text-ranive-text">{admin?.name}</p>
            <p className="text-ranive-muted">{admin?.email}</p>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
