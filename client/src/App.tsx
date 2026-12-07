import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastContainer } from './components/common/ToastContainer';
import { StoreLayout } from './components/layout/StoreLayout';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { ToastProvider } from './context/ToastContext';
import { WishlistProvider } from './context/WishlistContext';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PolicyPage } from './pages/PolicyPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ShopPage } from './pages/ShopPage';
import { WishlistPage } from './pages/WishlistPage';

// Code-split Admin Dashboard bundle for faster storefront mobile loading
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({
    default: m.AdminOverviewPage,
  }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({
    default: m.AdminProductsPage,
  }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage').then((m) => ({
    default: m.AdminCategoriesPage,
  }))
);
const AdminSubcategoriesPage = lazy(() =>
  import('./pages/admin/AdminSubcategoriesPage').then((m) => ({
    default: m.AdminSubcategoriesPage,
  }))
);
const AdminCollectionsPage = lazy(() =>
  import('./pages/admin/AdminCollectionsPage').then((m) => ({
    default: m.AdminCollectionsPage,
  }))
);
const AdminMediaPage = lazy(() =>
  import('./pages/admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage }))
);
const AdminHomepagePage = lazy(() =>
  import('./pages/admin/AdminHomepagePage').then((m) => ({
    default: m.AdminHomepagePage,
  }))
);
const AdminBannersPage = lazy(() =>
  import('./pages/admin/AdminBannersPage').then((m) => ({ default: m.AdminBannersPage }))
);
const AdminReviewsPage = lazy(() =>
  import('./pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('./pages/admin/AdminAnalyticsPage').then((m) => ({
    default: m.AdminAnalyticsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({
    default: m.AdminSettingsPage,
  }))
);
const AdminSeoPage = lazy(() =>
  import('./pages/admin/AdminSeoPage').then((m) => ({ default: m.AdminSeoPage }))
);
const AdminProfilePage = lazy(() =>
  import('./pages/admin/AdminProfilePage').then((m) => ({ default: m.AdminProfilePage }))
);

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ranive-ivory text-sm text-ranive-muted">
      Loading RANIVE Studio...
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <StoreProvider>
          <WishlistProvider>
            <AuthProvider>
              <BrowserRouter>
                <Routes>
                  {/* Customer Storefront */}
                  <Route element={<StoreLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage mode="all" />} />
                    <Route path="/category/:slug" element={<ShopPage mode="category" />} />
                    <Route
                      path="/jewellery"
                      element={<Navigate to="/category/jewellery" replace />}
                    />
                    <Route
                      path="/watches"
                      element={<Navigate to="/category/watches" replace />}
                    />
                    <Route path="/bags" element={<Navigate to="/category/bags" replace />} />
                    <Route
                      path="/purses-wallets"
                      element={<Navigate to="/category/purses-wallets" replace />}
                    />
                    <Route
                      path="/new-arrivals"
                      element={<ShopPage mode="new-arrivals" />}
                    />
                    <Route
                      path="/best-sellers"
                      element={<ShopPage mode="best-sellers" />}
                    />
                    <Route path="/product/:slug" element={<ProductDetailsPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/privacy-policy" element={<PolicyPage kind="privacy" />} />
                    <Route
                      path="/terms-and-conditions"
                      element={<PolicyPage kind="terms" />}
                    />
                    <Route
                      path="/shipping-policy"
                      element={<PolicyPage kind="shipping" />}
                    />
                    <Route
                      path="/return-exchange-policy"
                      element={<PolicyPage kind="returns" />}
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Admin Studio */}
                  <Route
                    path="/admin/login"
                    element={
                      <Suspense fallback={<AdminFallback />}>
                        <AdminLoginPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <Suspense fallback={<AdminFallback />}>
                        <AdminLayout />
                      </Suspense>
                    }
                  >
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="products" element={<AdminProductsPage />} />
                    <Route path="categories" element={<AdminCategoriesPage />} />
                    <Route path="subcategories" element={<AdminSubcategoriesPage />} />
                    <Route path="collections" element={<AdminCollectionsPage />} />
                    <Route path="media" element={<AdminMediaPage />} />
                    <Route path="homepage" element={<AdminHomepagePage />} />
                    <Route path="banners" element={<AdminBannersPage />} />
                    <Route path="reviews" element={<AdminReviewsPage />} />
                    <Route path="analytics" element={<AdminAnalyticsPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                    <Route path="seo" element={<AdminSeoPage />} />
                    <Route path="profile" element={<AdminProfilePage />} />
                  </Route>
                </Routes>
                <ToastContainer />
              </BrowserRouter>
            </AuthProvider>
          </WishlistProvider>
        </StoreProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
