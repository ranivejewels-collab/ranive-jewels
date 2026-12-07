import { Edit, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { Banner } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

export function AdminBannersPage() {
  const { showToast } = useToast();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [mediaTarget, setMediaTarget] = useState<'desktop' | 'mobile' | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState<'hero' | 'promotional'>('hero');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [buttonText, setButtonText] = useState('Shop Now');
  const [buttonLink, setButtonLink] = useState('/shop');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePublicId, setImagePublicId] = useState('');
  const [mobileImageUrl, setMobileImageUrl] = useState('');
  const [mobileImagePublicId, setMobileImagePublicId] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [slideDuration, setSlideDuration] = useState(5000);
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);

  const loadBanners = async () => {
    const res = await adminApi.getBanners();
    setBanners(res);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setType('hero');
    setTitle('');
    setSubtitle('');
    setDescription('');
    setButtonText('Shop Now');
    setButtonLink('/shop');
    setImageUrl('');
    setImagePublicId('');
    setMobileImageUrl('');
    setMobileImagePublicId('');
    setDisplayOrder(0);
    setSlideDuration(5000);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        type,
        title: title.trim(),
        subtitle,
        description,
        buttonText,
        buttonLink,
        imageUrl: imageUrl.trim(),
        imagePublicId,
        mobileImageUrl: mobileImageUrl.trim(),
        mobileImagePublicId,
        displayOrder: Number(displayOrder),
        slideDuration: Number(slideDuration),
        isActive,
      };
      if (editingId) {
        await adminApi.updateBanner(editingId, payload);
        showToast('Banner updated', 'success');
      } else {
        await adminApi.createBanner(payload);
        showToast('Banner created', 'success');
      }
      resetForm();
      loadBanners();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save banner', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminApi.deleteBanner(deleteTarget._id);
    showToast('Banner deleted', 'success');
    setDeleteTarget(null);
    loadBanners();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="section-eyebrow">Visual Campaigns</p>
        <h1 className="font-serif text-3xl text-ranive-text">Hero &amp; Promotional Banners</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-ranive-border bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-xl">{editingId ? 'Edit Banner' : 'Add Banner'}</h2>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs uppercase text-ranive-muted">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'hero' | 'promotional')}
                className="input-luxury"
              >
                <option value="hero">Hero Slider</option>
                <option value="promotional">Promotional Banner</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs uppercase text-ranive-muted">
                Display Order
              </label>
              <input
                type="number"
                min="0"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="input-luxury"
              />
            </div>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Heading Title *"
            className="input-luxury"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Subtitle / Eyebrow"
            className="input-luxury"
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="input-luxury"
          />

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Button Label"
              className="input-luxury"
            />
            <input
              type="text"
              value={buttonLink}
              onChange={(e) => setButtonLink(e.target.value)}
              placeholder="Button Link (/shop)"
              className="input-luxury"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Desktop Banner Image *
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL"
                className="input-luxury flex-1"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('desktop')}
                className="btn-outline px-3"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Mobile Image (Optional)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={mobileImageUrl}
                onChange={(e) => setMobileImageUrl(e.target.value)}
                placeholder="Mobile Image URL"
                className="input-luxury flex-1"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('mobile')}
                className="btn-outline px-3"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-ranive-primary"
              />
              Active
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-ranive-muted">Duration (ms)</span>
              <input
                type="number"
                min="1500"
                step="500"
                value={slideDuration}
                onChange={(e) => setSlideDuration(Number(e.target.value))}
                className="input-luxury w-24 py-1.5"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              <Plus className="h-4 w-4" />
              {editingId ? 'Update Banner' : 'Create Banner'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {banners.map((b) => (
            <div
              key={b._id}
              className="flex flex-col gap-4 border border-ranive-border bg-white p-4 sm:flex-row sm:items-center"
            >
              <img
                src={optimizeImageUrl(b.imageUrl, 360)}
                alt={b.title}
                className="h-24 w-40 shrink-0 object-cover bg-ranive-cream"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-ranive-cream px-2 py-0.5 text-[10px] uppercase tracking-wider text-ranive-primary">
                    {b.type}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase ${
                      b.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {b.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-xl">{b.title}</h3>
                <p className="text-xs text-ranive-muted">{b.buttonLink}</p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(b._id);
                    setType(b.type);
                    setTitle(b.title);
                    setSubtitle(b.subtitle);
                    setDescription(b.description);
                    setButtonText(b.buttonText);
                    setButtonLink(b.buttonLink);
                    setImageUrl(b.imageUrl);
                    setImagePublicId(b.imagePublicId);
                    setMobileImageUrl(b.mobileImageUrl);
                    setMobileImagePublicId(b.mobileImagePublicId);
                    setDisplayOrder(b.displayOrder);
                    setSlideDuration(b.slideDuration);
                    setIsActive(b.isActive);
                  }}
                  className="p-2 text-ranive-text hover:text-ranive-primary"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(b)}
                  className="p-2 text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        folder="ranive/banners"
        onClose={() => setMediaTarget(null)}
        onSelect={([chosen]) => {
          if (!chosen) return;
          if (mediaTarget === 'desktop') {
            setImageUrl(chosen.url);
            setImagePublicId(chosen.publicId);
          } else {
            setMobileImageUrl(chosen.url);
            setMobileImagePublicId(chosen.publicId);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Banner"
        message={`Delete banner "${deleteTarget?.title}"?`}
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
