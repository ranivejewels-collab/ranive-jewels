import { Image as ImageIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';

export function AdminSeoPage() {
  const { settings, refreshStoreData } = useStore();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ogImage, setOgImage] = useState('');
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  useEffect(() => {
    if (!settings?.seoDefaults) return;
    setTitle(settings.seoDefaults.title || '');
    setDescription(settings.seoDefaults.description || '');
    setOgImage(settings.seoDefaults.ogImage || '');
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await adminApi.updateSettings({
        seoDefaults: { title, description, ogImage },
      });
      await refreshStoreData();
      showToast('SEO defaults updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save SEO', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
      <div>
        <p className="section-eyebrow">Search Optimization</p>
        <h1 className="font-serif text-3xl text-ranive-text">SEO Settings</h1>
      </div>

      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Default Meta Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Default Meta Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Default Open Graph Image URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              className="input-luxury flex-1"
            />
            <button
              type="button"
              onClick={() => setMediaOpen(true)}
              className="btn-outline px-3"
            >
              <ImageIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save SEO Defaults'}
        </button>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        folder="ranive/seo"
        onClose={() => setMediaOpen(false)}
        onSelect={([chosen]) => {
          if (chosen) setOgImage(chosen.url);
        }}
      />
    </form>
  );
}
