import { Link as LinkIcon, Search, Trash2, Upload } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { MediaItem } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

export function AdminMediaPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);

  const loadMedia = async (q = '') => {
    setLoading(true);
    try {
      const res = await adminApi.getMedia(q, 1);
      setItems(res.items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      setUploading(true);
      await adminApi.uploadMedia(files, 'ranive/library');
      showToast('Uploaded to Cloudinary successfully', 'success');
      loadMedia(search);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    try {
      await adminApi.addMediaUrl({ url: urlInput.trim() });
      showToast('Image URL saved to library', 'success');
      setUrlInput('');
      loadMedia(search);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid URL', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteMedia(deleteTarget._id);
      showToast('Media item removed', 'success');
      setDeleteTarget(null);
      loadMedia(search);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cannot delete media item', 'error');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="section-eyebrow">Cloudinary Assets</p>
        <h1 className="font-serif text-3xl text-ranive-text">Media Library</h1>
      </div>

      <div className="grid grid-cols-1 gap-4 border border-ranive-border bg-white p-5 lg:grid-cols-12">
        <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-ranive-primary px-4 py-3 text-xs font-medium uppercase tracking-wider text-ranive-primary hover:bg-ranive-ivory lg:col-span-4">
          <Upload className="h-4 w-4" />
          {uploading ? 'Uploading...' : 'Upload Files to Cloudinary'}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={handleUpload}
            className="hidden"
          />
        </label>

        <form onSubmit={handleAddUrl} className="flex gap-2 lg:col-span-5">
          <div className="relative flex-1">
            <LinkIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ranive-muted" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Add image via external URL..."
              className="input-luxury pl-9"
            />
          </div>
          <button type="submit" className="btn-outline">
            Add URL
          </button>
        </form>

        <div className="relative lg:col-span-3">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ranive-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              loadMedia(e.target.value);
            }}
            placeholder="Search library..."
            className="input-luxury pl-9"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-ranive-muted">Loading media...</p>
      ) : items.length === 0 ? (
        <div className="border border-ranive-border bg-white p-12 text-center text-sm text-ranive-muted">
          No media assets yet. Upload product photos or brand assets above.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((item) => (
            <div key={item._id} className="group border border-ranive-border bg-white p-2">
              <div className="aspect-square overflow-hidden bg-ranive-cream">
                <img
                  src={optimizeImageUrl(item.url, 320)}
                  alt={item.altText || item.fileName}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] text-ranive-muted" title={item.fileName}>
                  {item.fileName}
                </span>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="shrink-0 p-1 text-rose-600 hover:text-rose-800"
                  aria-label="Delete media"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message="Delete this asset? Images currently referenced by any product, category, banner, or setting are protected from deletion."
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
