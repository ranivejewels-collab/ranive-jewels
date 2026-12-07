import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminAnalyticsOverview, adminApi } from '../../services/adminApi';

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getAnalytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-ranive-muted">Loading dashboard statistics...</p>;
  }

  const inv = data?.inventory;
  const wa = data?.whatsapp;

  const cards = [
    { label: 'Total Products', value: inv?.totalProducts ?? 0, link: '/admin/products' },
    { label: 'Active Products', value: inv?.activeProducts ?? 0, link: '/admin/products?status=active' },
    { label: 'Draft Products', value: inv?.draftProducts ?? 0, link: '/admin/products?status=draft' },
    { label: 'Out of Stock', value: inv?.outOfStockProducts ?? 0, link: '/admin/products' },
    { label: 'Main Categories', value: inv?.totalMainCategories ?? 0, link: '/admin/categories' },
    { label: 'Subcategories', value: inv?.totalSubcategories ?? 0, link: '/admin/subcategories' },
    { label: 'New Arrivals', value: inv?.newArrivalProducts ?? 0, link: '/admin/products' },
    { label: 'Best Sellers', value: inv?.bestSellerProducts ?? 0, link: '/admin/products' },
    { label: 'WhatsApp Clicks (Total)', value: wa?.totalClicks ?? 0, link: '/admin/analytics' },
    { label: 'WhatsApp Clicks (30d)', value: wa?.last30DaysClicks ?? 0, link: '/admin/analytics' },
    { label: 'Pending Reviews', value: inv?.pendingReviews ?? 0, link: '/admin/reviews' },
    { label: 'Client Inquiries', value: inv?.totalInquiries ?? 0, link: '/admin/analytics' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-eyebrow">Dashboard</p>
          <h1 className="font-serif text-3xl text-ranive-text">Store Overview</h1>
        </div>
        <Link to="/admin/products" className="btn-primary">
          Manage Products
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            to={card.link}
            className="border border-ranive-border bg-white p-5 transition-colors hover:border-ranive-primary"
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-ranive-muted">
              {card.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-medium text-ranive-text">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      {wa && wa.topInquiredProducts.length > 0 && (
        <div className="border border-ranive-border bg-white p-6">
          <h2 className="font-serif text-2xl text-ranive-text">
            Most Inquired Products on WhatsApp
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ranive-border text-xs uppercase tracking-wider text-ranive-muted">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">SKU</th>
                  <th className="py-2.5">WhatsApp Clicks</th>
                </tr>
              </thead>
              <tbody>
                {wa.topInquiredProducts.map((item) => (
                  <tr key={item._id} className="border-b border-ranive-border/60">
                    <td className="py-3 pr-4 font-medium">{item.productName}</td>
                    <td className="py-3 pr-4 text-xs text-ranive-muted">{item._id}</td>
                    <td className="py-3 font-semibold text-ranive-primary">{item.clicks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
