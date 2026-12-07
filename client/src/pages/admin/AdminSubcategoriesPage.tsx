import { Edit, Plus, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { CategoryNode } from '../../types';

export function AdminSubcategoriesPage() {
  const { refreshStoreData } = useStore();
  const { showToast } = useToast();

  const [mainCategories, setMainCategories] = useState<CategoryNode[]>([]);
  const [subcategories, setSubcategories] = useState<CategoryNode[]>([]);
  const [filterParent, setFilterParent] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [parentCategory, setParentCategory] = useState('');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<CategoryNode | null>(null);

  const loadData = async () => {
    const res = await adminApi.getCategories();
    setMainCategories(res.tree);
    setSubcategories(res.flat.filter((c) => Boolean(c.parentCategory)));
    if (!parentCategory && res.tree[0]) {
      setParentCategory(res.tree[0]._id);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDisplayOrder(0);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !parentCategory) return;
    try {
      const payload = {
        name: name.trim(),
        parentCategory,
        displayOrder: Number(displayOrder),
        isActive,
        showInNav: true,
        showOnHome: false,
      };
      if (editingId) {
        await adminApi.updateCategory(editingId, payload);
        showToast('Subcategory updated', 'success');
      } else {
        await adminApi.createCategory(payload);
        showToast('Subcategory created', 'success');
      }
      resetForm();
      await loadData();
      refreshStoreData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save subcategory', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCategory(deleteTarget._id);
      showToast('Subcategory deleted', 'success');
      setDeleteTarget(null);
      await loadData();
      refreshStoreData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cannot delete subcategory', 'error');
      setDeleteTarget(null);
    }
  };

  const filteredSubs = subcategories.filter((s) => {
    if (!filterParent) return true;
    const pid =
      typeof s.parentCategory === 'object' && s.parentCategory
        ? s.parentCategory._id
        : s.parentCategory;
    return pid === filterParent;
  });

  return (
    <div className="space-y-8">
      <div>
        <p className="section-eyebrow">Taxonomy</p>
        <h1 className="font-serif text-3xl text-ranive-text">Subcategories</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-ranive-border bg-white p-6 lg:col-span-4"
        >
          <h2 className="font-serif text-xl">
            {editingId ? 'Edit Subcategory' : 'Add Subcategory'}
          </h2>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider">
              Main Category *
            </label>
            <select
              value={parentCategory}
              onChange={(e) => setParentCategory(e.target.value)}
              className="input-luxury"
            >
              {mainCategories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wider">
              Subcategory Name *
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
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-ranive-primary"
            />
            Active
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              <Plus className="h-4 w-4" />
              {editingId ? 'Update' : 'Add Subcategory'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-outline">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between bg-white border border-ranive-border p-3">
            <span className="text-xs uppercase tracking-wider text-ranive-muted">
              Filter by Main Category
            </span>
            <select
              value={filterParent}
              onChange={(e) => setFilterParent(e.target.value)}
              className="input-luxury w-auto"
            >
              <option value="">All Categories</option>
              {mainCategories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto border border-ranive-border bg-white">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ranive-border bg-ranive-ivory/60 text-[11px] uppercase tracking-wider text-ranive-muted">
                  <th className="p-3.5">Subcategory</th>
                  <th className="p-3.5">Main Category</th>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubs.map((sub) => (
                  <tr key={sub._id} className="border-b border-ranive-border/60">
                    <td className="p-3.5 font-medium">{sub.name}</td>
                    <td className="p-3.5 text-xs text-ranive-muted">
                      {typeof sub.parentCategory === 'object' && sub.parentCategory
                        ? sub.parentCategory.name
                        : '—'}
                    </td>
                    <td className="p-3.5 text-xs">{sub.displayOrder}</td>
                    <td className="p-3.5 text-xs">
                      {sub.isActive ? 'Active' : 'Inactive'}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(sub._id);
                          setName(sub.name);
                          setParentCategory(
                            typeof sub.parentCategory === 'object' && sub.parentCategory
                              ? sub.parentCategory._id
                              : String(sub.parentCategory || '')
                          );
                          setDisplayOrder(sub.displayOrder);
                          setIsActive(sub.isActive);
                        }}
                        className="p-1.5 text-ranive-text hover:text-ranive-primary"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sub)}
                        className="p-1.5 text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Subcategory"
        message={`Delete "${deleteTarget?.name}"? Subcategories assigned to products cannot be deleted.`}
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
