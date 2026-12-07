import { Check, Link as LinkIcon, Search, Upload, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { MediaItem } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

interface MediaPickerModalProps {
  open: boolean;
  multiple?: boolean;
  folder?: string;
  onClose: () => void;
  onSelect: (selected: { url: string; publicId: string; alt?: string }[]) => void;
}

export function MediaPickerModal({
  open,
  multiple = false,
  folder = 'ranive/products',
  onClose,
  onSelect,
}: MediaPickerModalProps) {
  const { showToast } = useToast();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const loadMedia = async (q = '') => {
    setLoading(true);
    try {
      const res = await adminApi.getMedia(q, 1);
      setItems(res.items);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load media', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setSelectedIds(new Set());
      loadMedia();
    }
  }, [open]);

  if (!open) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    try {
      const uploaded = await adminApi.uploadMedia(files, folder);
      setItems((prev) => [...uploaded, ...prev]);
      if (!multiple && uploaded[0]) {
        onSelect([
          {
            url: uploaded[0].url,
            publicId: uploaded[0].publicId,
            alt: uploaded[0].altText,
          },
        ]);
        onClose();
      } else {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          uploaded.forEach((u) => next.add(u._id));
          return next;
        });
        showToast(`${uploaded.length} image(s) uploaded to Cloudinary`, 'success');
      }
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
      setUploading(true);
      const created = await adminApi.addMediaUrl({
        url: urlInput.trim(),
        folder,
      });
      setItems((prev) => [created, ...prev]);
      setUrlInput('');
      if (!multiple) {
        onSelect([{ url: created.url, publicId: created.publicId, alt: created.altText }]);
        onClose();
      } else {
        setSelectedIds((prev) => new Set(prev).add(created._id));
        showToast('Image URL added', 'success');
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid image URL', 'error');
    } finally {
      setUploading(false);
    }
  };

  const toggleItem = (item: MediaItem) => {
    if (!multiple) {
      onSelect([{ url: item.url, publicId: item.publicId, alt: item.altText }]);
      onClose();
      return;
    }
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(item._id)) next.delete(item._id);
      else next.add(item._id);
      return next;
    });
  };

  const confirmMultiple = () => {
    const chosen = items
      .filter((i) => selectedIds.has(i._id))
      .map((i) => ({ url: i.url, publicId: i.publicId, alt: i.altText }));
    if (chosen.length === 0) return;
    onSelect(chosen);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-ranive-border px-6 py-4">
          <h3 className="font-serif text-2xl text-ranive-text">Media Library</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-ranive-muted hover:text-ranive-text"
            aria-label="Close media picker"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 border-b border-ranive-border bg-ranive-ivory/60 px-6 py-4 md:grid-cols-2">
          <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-ranive-primary bg-white px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-ranive-primary hover:bg-ranive-cream/50">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload File(s) to Cloudinary'}
            <input
              type="file"
              accept="image/*"
              multiple={multiple}
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <form onSubmit={handleAddUrl} className="flex gap-2">
            <div className="relative flex-1">
              <LinkIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ranive-muted" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Or paste external image URL..."
                className="input-luxury pl-9"
              />
            </div>
            <button type="submit" disabled={uploading} className="btn-outline px-4">
              Add
            </button>
          </form>
        </div>

        <div className="border-b border-ranive-border px-6 py-3">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ranive-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadMedia(e.target.value);
              }}
              placeholder="Search media..."
              className="input-luxury pl-9"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <p className="text-sm text-ranive-muted">Loading media assets...</p>
          ) : items.length === 0 ? (
            <p className="py-12 text-center text-sm text-ranive-muted">
              No media assets found. Upload an image or paste an image URL above.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              {items.map((item) => {
                const isSelected = selectedIds.has(item._id);
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => toggleItem(item)}
                    className={`group relative aspect-square overflow-hidden border text-left transition ${
                      isSelected
                        ? 'border-ranive-primary ring-2 ring-ranive-primary'
                        : 'border-ranive-border hover:border-ranive-primary'
                    }`}
                  >
                    <img
                      src={optimizeImageUrl(item.url, 300)}
                      alt={item.altText || item.fileName}
                      className="h-full w-full object-cover"
                    />
                    {isSelected && (
                      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ranive-primary text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {multiple && (
          <div className="flex items-center justify-between border-t border-ranive-border px-6 py-4">
            <span className="text-xs text-ranive-muted">
              {selectedIds.size} image(s) selected
            </span>
            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="btn-outline">
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedIds.size === 0}
                onClick={confirmMultiple}
                className="btn-primary"
              >
                Insert Selected
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
