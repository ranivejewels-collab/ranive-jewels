import { Edit, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { CategoryNode } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

export function AdminCategoriesPage() {
  const { refreshStoreData } = useStore();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [mediaOpen, setMediaOpen] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePublicId, setImagePublicId] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [showInNav, setShowInNav] = useState(true);
  const [showOnHome, setShowOnHome] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryNode | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getCategories();
      setCategories(res.tree);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setImagePublicId('');
    setDisplayOrder(categories.length + 1);
    setIsActive(true);
    setShowInNav(true);
    setShowOnHome(true);
  };

  const handleEdit = (cat: CategoryNode) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setImageUrl(cat.imageUrl || '');
    setImagePublicId(cat.imagePublicId || '');
    setDisplayOrder(cat.displayOrder || 0);
    setIsActive(cat.isActive);
    setShowInNav(cat.showInNav);
    setShowOnHome(cat.showOnHome);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        description,
        imageUrl,
        imagePublicId,
        displayOrder: Number(displayOrder),
        isActive,
        showInNav,
        showOnHome,
        parentCategory: null,
      };
      if (editingId) {
        await adminApi.updateCategory(editingId, payload);
        showToast('Category updated', 'success');
      } else {
        await adminApi.createCategory(payload);
        showToast('Category created', 'success');
      }
      resetForm();
      await loadCategories();
      refreshStoreData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save category', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCategory(deleteTarget._id);
      showToast('Category deleted', 'success');
      setDeleteTarget(null);
      await loadCategories();
      refreshStoreData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cannot delete category', 'error');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="section-eyebrow">Taxonomy</p>
        <h1 className="font-serif text-3xl text-ranive-text">Main Categories</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-ranive-border bg-white p-6 lg:col-span-5"
        >
          <h2 className="font-serif text-xl text-ranive-text">
            {editingId ? 'Edit Category' : 'Add Category'}
          </h2>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-luxury"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-luxury"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider">
              Category Image
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL"
                className="input-luxury flex-1"
              />
              <button
                type="button"
                onClick={() => setMediaOpen(true)}
                className="btn-outline px-3"
                title="Pick or upload image"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider">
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

          <div className="flex flex-wrap gap-4 pt-1 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-ranive-primary"
              />
              Active
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={showInNav}
                onChange={(e) => setShowInNav(e.target.checked)}
                className="accent-ranive-primary"
              />
              Show in Nav
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={showOnHome}
                onChange={(e) => setShowOnHome(e.target.checked)}
                className="accent-ranive-primary"
              />
              Show on Home
            </label>
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              <Plus className="h-4 w-4" />
              {editingId ? 'Update' : 'Create Category'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="border border-ranive-border bg-white lg:col-span-7 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ranive-border bg-ranive-ivory/60 text-[11px] uppercase tracking-wider text-ranive-muted">
                <th className="p-3.5">Image</th>
                <th className="p-3.5">Name</th>
                <th className="p-3.5">Order</th>
                <th className="p-3.5">Subcategories</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-ranive-muted">
                    Loading...
                  </td>
                </tr>
              ) : (
                categories.map((cat) => (
                  <tr key={cat._id} className="border-b border-ranive-border/60">
                    <td className="p-3.5">
                      <div className="h-10 w-10 bg-ranive-cream overflow-hidden">
                        {cat.imageUrl && (
                          <img
                            src={optimizeImageUrl(cat.imageUrl, 120)}
                            alt={cat.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 font-medium">{cat.name}</td>
                    <td className="p-3.5 text-xs text-ranive-muted">{cat.displayOrder}</td>
                    <td className="p-3.5 text-xs text-ranive-muted">
                      {cat.subcategories?.length || 0}
                    </td>
                    <td className="p-3.5 text-xs">
                      <span
                        className={`px-2 py-0.5 text-[11px] uppercase ${
                          cat.isActive
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleEdit(cat)}
                        className="p-1.5 text-ranive-text hover:text-ranive-primary"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="p-1.5 text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        folder="ranive/categories"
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
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories with subcategories or products cannot be deleted.`}
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
