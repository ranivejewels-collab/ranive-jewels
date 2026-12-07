import { useEffect, useState } from 'react';
import { AdminAnalyticsOverview, adminApi } from '../../services/adminApi';

export function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalyticsOverview | null>(null);
  const [inquiries, setInquiries] = useState<
    {
      _id: string;
      type: 'newsletter' | 'contact';
      name: string;
      email: string;
      phone: string;
      subject: string;
      message: string;
      createdAt: string;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.getAnalytics(), adminApi.getInquiries()])
      .then(([a, i]) => {
        setAnalytics(a);
        setInquiries(i);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-ranive-muted">Loading analytics...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="section-eyebrow">Engagement</p>
        <h1 className="font-serif text-3xl text-ranive-text">
          WhatsApp &amp; Client Inquiry Analytics
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-ranive-border bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-ranive-muted">
            Total WhatsApp Clicks
          </p>
          <p className="mt-2 font-serif text-3xl">{analytics?.whatsapp.totalClicks ?? 0}</p>
        </div>
        <div className="border border-ranive-border bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-ranive-muted">
            Last 30 Days Clicks
          </p>
          <p className="mt-2 font-serif text-3xl">
            {analytics?.whatsapp.last30DaysClicks ?? 0}
          </p>
        </div>
        <div className="border border-ranive-border bg-white p-5">
          <p className="text-xs uppercase tracking-wider text-ranive-muted">
            Contact &amp; Newsletter Leads
          </p>
          <p className="mt-2 font-serif text-3xl">{inquiries.length}</p>
        </div>
      </div>

      <div className="border border-ranive-border bg-white p-6">
        <h2 className="font-serif text-xl">Recent WhatsApp Click Events</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ranive-border text-xs uppercase text-ranive-muted">
                <th className="py-2 pr-4">Channel</th>
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Variant</th>
                <th className="py-2 pr-4">Qty</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {analytics?.whatsapp.recentClicks.map((c) => (
                <tr key={c._id} className="border-b border-ranive-border/60">
                  <td className="py-2.5 pr-4 uppercase text-xs font-medium text-ranive-primary">
                    {c.type}
                  </td>
                  <td className="py-2.5 pr-4">{c.productName || 'General Inquiry'}</td>
                  <td className="py-2.5 pr-4 text-xs text-ranive-muted">
                    {[c.selectedColor, c.selectedSize].filter(Boolean).join(' / ') || '—'}
                  </td>
                  <td className="py-2.5 pr-4">{c.quantity}</td>
                  <td className="py-2.5 text-xs text-ranive-muted">
                    {new Date(c.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {(!analytics?.whatsapp.recentClicks ||
                analytics.whatsapp.recentClicks.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-ranive-muted">
                    No WhatsApp click events recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border border-ranive-border bg-white p-6">
        <h2 className="font-serif text-xl">Contact Inquiries &amp; Subscribers</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ranive-border text-xs uppercase text-ranive-muted">
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Email</th>
                <th className="py-2 pr-4">Message</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq._id} className="border-b border-ranive-border/60">
                  <td className="py-2.5 pr-4 text-xs uppercase">{inq.type}</td>
                  <td className="py-2.5 pr-4">{inq.name || '—'}</td>
                  <td className="py-2.5 pr-4">{inq.email}</td>
                  <td className="py-2.5 pr-4 text-xs text-ranive-muted">
                    {inq.message || 'Subscribed to newsletter'}
                  </td>
                  <td className="py-2.5 text-xs text-ranive-muted">
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {inquiries.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-ranive-muted">
                    No inquiries or subscribers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
