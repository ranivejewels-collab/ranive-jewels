import { Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { InstagramItem, WebsiteSettings } from '../../types';

export function AdminHomepagePage() {
  const { settings, refreshStoreData } = useStore();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const [announcement, setAnnouncement] = useState({
    enabled: true,
    text: '',
    link: '/shop',
  });
  const [homepageConfig, setHomepageConfig] = useState<WebsiteSettings['homepageConfig']>({
    showHero: true,
    heroSlideDuration: 5000,
    showCategories: true,
    showNewArrivals: true,
    newArrivalsLimit: 8,
    showBestSellers: true,
    bestSellersLimit: 8,
    showCollections: true,
    showPromoBanner: true,
    showTrending: true,
    trendingLimit: 8,
    showReviews: true,
    showInstagram: true,
    showNewsletter: true,
  });
  const [instagramGallery, setInstagramGallery] = useState<InstagramItem[]>([]);
  const [footerContent, setFooterContent] = useState({
    aboutText: '',
    copyrightText: '',
  });

  useEffect(() => {
    if (!settings) return;
    setAnnouncement(settings.announcementBar);
    setHomepageConfig(settings.homepageConfig);
    setInstagramGallery(settings.instagramGallery || []);
    setFooterContent(settings.footerContent);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await adminApi.updateSettings({
        announcementBar: announcement,
        homepageConfig,
        instagramGallery,
        footerContent,
      });
      await refreshStoreData();
      showToast('Homepage configuration saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-eyebrow">Storefront Layout</p>
          <h1 className="font-serif text-3xl text-ranive-text">Homepage Management</h1>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Announcement Bar */}
      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Announcement Bar</h2>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={announcement.enabled}
              onChange={(e) =>
                setAnnouncement((p) => ({ ...p, enabled: e.target.checked }))
              }
              className="accent-ranive-primary"
            />
            Enabled
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            value={announcement.text}
            onChange={(e) => setAnnouncement((p) => ({ ...p, text: e.target.value }))}
            placeholder="Announcement text"
            className="input-luxury"
          />
          <input
            type="text"
            value={announcement.link}
            onChange={(e) => setAnnouncement((p) => ({ ...p, link: e.target.value }))}
            placeholder="Target link (e.g. /shop)"
            className="input-luxury"
          />
        </div>
      </div>

      {/* Section Toggles & Limits */}
      <div className="border border-ranive-border bg-white p-6 space-y-5">
        <h2 className="font-serif text-xl">Section Visibility &amp; Product Counts</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            { key: 'showHero', label: 'Hero Banner Slider' },
            { key: 'showCategories', label: 'Shop By Category' },
            { key: 'showNewArrivals', label: 'New Arrivals Section' },
            { key: 'showBestSellers', label: 'Best Sellers Section' },
            { key: 'showCollections', label: 'Featured Collections' },
            { key: 'showPromoBanner', label: 'Promotional Banner' },
            { key: 'showTrending', label: 'All / Trending Products' },
            { key: 'showReviews', label: 'Customer Reviews' },
            { key: 'showInstagram', label: 'Instagram Gallery' },
            { key: 'showNewsletter', label: 'Newsletter / Concierge' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={
                  homepageConfig[item.key as keyof typeof homepageConfig] as boolean
                }
                onChange={(e) =>
                  setHomepageConfig((p) => ({
                    ...p,
                    [item.key]: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-ranive-primary"
              />
              {item.label}
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-ranive-border pt-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Hero Duration (ms)
            </label>
            <input
              type="number"
              min="1500"
              step="500"
              value={homepageConfig.heroSlideDuration}
              onChange={(e) =>
                setHomepageConfig((p) => ({
                  ...p,
                  heroSlideDuration: Number(e.target.value),
                }))
              }
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              New Arrivals Limit
            </label>
            <input
              type="number"
              min="1"
              max="24"
              value={homepageConfig.newArrivalsLimit}
              onChange={(e) =>
                setHomepageConfig((p) => ({
                  ...p,
                  newArrivalsLimit: Number(e.target.value),
                }))
              }
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Best Sellers Limit
            </label>
            <input
              type="number"
              min="1"
              max="24"
              value={homepageConfig.bestSellersLimit}
              onChange={(e) =>
                setHomepageConfig((p) => ({
                  ...p,
                  bestSellersLimit: Number(e.target.value),
                }))
              }
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Trending Limit
            </label>
            <input
              type="number"
              min="1"
              max="24"
              value={homepageConfig.trendingLimit}
              onChange={(e) =>
                setHomepageConfig((p) => ({
                  ...p,
                  trendingLimit: Number(e.target.value),
                }))
              }
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      {/* Instagram Gallery */}
      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Instagram Gallery</h2>
          <button
            type="button"
            onClick={() => setMediaOpen(true)}
            className="btn-outline px-4 py-2"
          >
            <Plus className="h-4 w-4" />
            Add Photo
          </button>
        </div>

        <div className="space-y-3">
          {instagramGallery.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 items-center gap-3 border border-ranive-border p-3 sm:grid-cols-12"
            >
              <img
                src={item.imageUrl}
                alt={item.caption || 'Instagram'}
                className="h-14 w-14 object-cover sm:col-span-2"
              />
              <input
                type="url"
                value={item.postUrl}
                onChange={(e) =>
                  setInstagramGallery((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, postUrl: e.target.value } : x))
                  )
                }
                placeholder="Instagram Post URL"
                className="input-luxury sm:col-span-5"
              />
              <input
                type="text"
                value={item.caption}
                onChange={(e) =>
                  setInstagramGallery((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, caption: e.target.value } : x))
                  )
                }
                placeholder="Caption"
                className="input-luxury sm:col-span-4"
              />
              <button
                type="button"
                onClick={() =>
                  setInstagramGallery((prev) => prev.filter((_, i) => i !== idx))
                }
                className="p-2 text-rose-600 sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {instagramGallery.length === 0 && (
            <p className="text-xs text-ranive-muted">
              No Instagram gallery photos added. Section remains hidden until photos are added.
            </p>
          )}
        </div>
      </div>

      {/* Footer Content */}
      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <h2 className="font-serif text-xl">Footer Content</h2>
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Brand Summary
          </label>
          <textarea
            rows={2}
            value={footerContent.aboutText}
            onChange={(e) =>
              setFooterContent((p) => ({ ...p, aboutText: e.target.value }))
            }
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Copyright Line (use {'{year}'} placeholder)
          </label>
          <input
            type="text"
            value={footerContent.copyrightText}
            onChange={(e) =>
              setFooterContent((p) => ({ ...p, copyrightText: e.target.value }))
            }
            className="input-luxury"
          />
        </div>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        multiple
        folder="ranive/instagram"
        onClose={() => setMediaOpen(false)}
        onSelect={(chosen) =>
          setInstagramGallery((prev) => [
            ...prev,
            ...chosen.map((c) => ({
              imageUrl: c.url,
              imagePublicId: c.publicId,
              postUrl: '',
              caption: '',
            })),
          ])
        }
      />
    </form>
  );
}
