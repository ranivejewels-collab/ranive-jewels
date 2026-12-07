import { Edit, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { Collection, Product } from '../../types';

export function AdminCollectionsPage() {
  const { showToast } = useToast();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [mediaOpen, setMediaOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePublicId, setImagePublicId] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Collection | null>(null);

  const loadData = async () => {
    const [colRes, prodRes] = await Promise.all([
      adminApi.getCollections(),
      adminApi.getProducts({ limit: 50, status: 'all' }),
    ]);
    setCollections(colRes);
    setProducts(prodRes.items);
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setImagePublicId('');
    setSelectedProducts(new Set());
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: name.trim(),
        description,
        imageUrl,
        imagePublicId,
        products: Array.from(selectedProducts),
        isActive,
      };
      if (editingId) {
        await adminApi.updateCollection(editingId, payload);
        showToast('Collection updated', 'success');
      } else {
        await adminApi.createCollection(payload);
        showToast('Collection created', 'success');
      }
      resetForm();
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save collection', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminApi.deleteCollection(deleteTarget._id);
    showToast('Collection deleted', 'success');
    setDeleteTarget(null);
    loadData();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="section-eyebrow">Editorial</p>
        <h1 className="font-serif text-3xl text-ranive-text">Featured Collections</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-ranive-border bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-xl">
            {editingId ? 'Edit Collection' : 'New Collection'}
          </h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Collection Name *"
            className="input-luxury"
          />
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Collection narrative..."
            className="input-luxury"
          />
          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Cover Image URL"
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

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider">
              Assign Products ({selectedProducts.size})
            </p>
            <div className="max-h-48 space-y-1.5 overflow-y-auto border border-ranive-border p-3">
              {products.map((p) => (
                <label key={p._id} className="flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={selectedProducts.has(p._id)}
                    onChange={(e) => {
                      const next = new Set(selectedProducts);
                      if (e.target.checked) next.add(p._id);
                      else next.delete(p._id);
                      setSelectedProducts(next);
                    }}
                    className="accent-ranive-primary"
                  />
                  <span className="truncate">
                    {p.name} ({p.sku})
                  </span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-ranive-primary"
            />
            Active on Storefront
          </label>

          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              <Plus className="h-4 w-4" />
              {editingId ? 'Update' : 'Create Collection'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {collections.map((col) => (
            <div
              key={col._id}
              className="flex items-start justify-between gap-4 border border-ranive-border bg-white p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-xl">{col.name}</h3>
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase ${
                      col.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-ranive-cream text-ranive-muted'
                    }`}
                  >
                    {col.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ranive-muted">{col.description}</p>
                <p className="mt-2 text-xs font-medium text-ranive-primary">
                  {col.products?.length || 0} product(s) assigned
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(col._id);
                    setName(col.name);
                    setDescription(col.description);
                    setImageUrl(col.imageUrl);
                    setImagePublicId(col.imagePublicId);
                    setSelectedProducts(new Set(col.products.map((p) => p._id)));
                    setIsActive(col.isActive);
                  }}
                  className="p-2 text-ranive-text hover:text-ranive-primary"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(col)}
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
        open={mediaOpen}
        folder="ranive/collections"
        onClose={() => setMediaOpen(false)}
        onSelect={([chosen]) => {
          if (chosen) {
            setImageUrl(chosen.url);
            setImagePublicId(chosen.publicId);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Collection"
        message={`Delete collection "${deleteTarget?.name}"?`}
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
