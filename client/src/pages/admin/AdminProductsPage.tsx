import { Copy, Edit, Plus, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ProductFormModal } from '../../components/admin/ProductFormModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { CategoryNode, Product } from '../../types';
import { formatPrice, getCategoryName, getMainProductImage } from '../../utils/formatters';
import { optimizeImageUrl } from '../../utils/image';

export function AdminProductsPage() {
  const { settings, refreshStoreData } = useStore();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesLoadError, setCategoriesLoadError] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const symbol = settings?.currency?.symbol || '₹';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const prodRes = await adminApi.getProducts({
        page,
        limit: 15,
        search: search || undefined,
        category: categoryFilter || undefined,
        status: statusFilter,
      });
      setProducts(prodRes.items);
      setTotal(prodRes.total);
      setTotalPages(Math.max(1, prodRes.totalPages));
      setSelectedIds(new Set());
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, statusFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    adminApi
      .getCategories()
      .then((response) => setCategories(response.tree))
      .catch((err) => {
        setCategoriesLoadError(true);
        showToast(err instanceof Error ? err.message : 'Failed to load categories', 'error');
      })
      .finally(() => setCategoriesLoading(false));
  }, [showToast]);

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkStatus = async (status: 'active' | 'draft') => {
    if (selectedIds.size === 0) return;
    try {
      await adminApi.bulkUpdateProductStatus(Array.from(selectedIds), status);
      showToast(`Updated ${selectedIds.size} product(s) to ${status}`, 'success');
      loadData();
      refreshStoreData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Bulk update failed', 'error');
    }
  };

  const handleQuickToggleStatus = async (prod: Product) => {
    try {
      const nextStatus = prod.status === 'active' ? 'draft' : 'active';
      await adminApi.updateProduct(prod._id, {
        name: prod.name,
        mainCategory:
          typeof prod.mainCategory === 'object' ? prod.mainCategory._id : prod.mainCategory,
        regularPrice: prod.regularPrice,
        sellingPrice: prod.sellingPrice,
        stockQuantity: prod.stockQuantity,
        status: nextStatus,
      });
      showToast(`${prod.name} marked as ${nextStatus}`, 'success');
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update status', 'error');
    }
  };

  const handleDuplicate = async (prod: Product) => {
    try {
      await adminApi.duplicateProduct(prod._id);
      showToast(`Duplicated "${prod.name}" as draft`, 'success');
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Duplicate failed', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await adminApi.deleteProduct(deleteTarget._id);
      showToast(`Deleted "${deleteTarget.name}"`, 'success');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-eyebrow">Catalogue</p>
          <h1 className="font-serif text-3xl text-ranive-text">Products ({total})</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setFormOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 border border-ranive-border bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ranive-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name or SKU..."
            className="input-luxury pl-9"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury w-auto min-w-[160px]"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-luxury w-auto min-w-[140px]"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
        </select>

        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 border-l border-ranive-border pl-3">
            <button
              type="button"
              onClick={() => handleBulkStatus('active')}
              className="border border-emerald-600 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
            >
              Publish ({selectedIds.size})
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatus('draft')}
              className="border border-ranive-border px-3 py-1.5 text-xs font-medium text-ranive-muted hover:bg-ranive-ivory"
            >
              Move to Draft
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-ranive-border bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ranive-border bg-ranive-ivory/60 text-[11px] uppercase tracking-wider text-ranive-muted">
              <th className="p-3.5 w-10">
                <input
                  type="checkbox"
                  checked={products.length > 0 && selectedIds.size === products.length}
                  onChange={(e) =>
                    setSelectedIds(
                      e.target.checked ? new Set(products.map((p) => p._id)) : new Set()
                    )
                  }
                  className="accent-ranive-primary"
                />
              </th>
              <th className="p-3.5">Image</th>
              <th className="p-3.5">Product Name</th>
              <th className="p-3.5">SKU</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Flags</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-ranive-muted">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={10} className="p-8 text-center text-ranive-muted">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((prod) => {
                const img = getMainProductImage(prod);
                return (
                  <tr key={prod._id} className="border-b border-ranive-border/60 hover:bg-ranive-ivory/40">
                    <td className="p-3.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(prod._id)}
                        onChange={() => handleToggleSelect(prod._id)}
                        className="accent-ranive-primary"
                      />
                    </td>
                    <td className="p-3.5">
                      <div className="h-12 w-10 overflow-hidden bg-ranive-cream">
                        {img ? (
                          <img
                            src={optimizeImageUrl(img, 120)}
                            alt={prod.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-[9px] text-ranive-muted">
                            No Img
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-ranive-text">{prod.name}</td>
                    <td className="p-3.5 text-xs text-ranive-muted">{prod.sku}</td>
                    <td className="p-3.5 text-xs text-ranive-muted">
                      {getCategoryName(prod.mainCategory)}
                    </td>
                    <td className="p-3.5 text-xs">
                      <div className="font-semibold">
                        {prod.sellingPrice > 0 ? formatPrice(prod.sellingPrice, symbol) : 'Pending'}
                      </div>
                      {prod.regularPrice > prod.sellingPrice && prod.sellingPrice > 0 && (
                        <div className="text-ranive-muted line-through">
                          {formatPrice(prod.regularPrice, symbol)}
                        </div>
                      )}
                    </td>
                    <td className="p-3.5 text-xs">{prod.stockQuantity}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => handleQuickToggleStatus(prod)}
                        className={`px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wider ${
                          prod.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {prod.status}
                      </button>
                    </td>
                    <td className="p-3.5 text-[11px] text-ranive-muted">
                      {[prod.isNewArrival && 'New', prod.isBestSeller && 'Best']
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(prod);
                            setFormOpen(true);
                          }}
                          title="Edit"
                          className="p-1.5 text-ranive-text hover:text-ranive-primary"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(prod)}
                          title="Duplicate"
                          className="p-1.5 text-ranive-text hover:text-ranive-primary"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(prod)}
                          title="Delete"
                          className="p-1.5 text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="btn-outline px-4 py-1.5 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-xs text-ranive-muted">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn-outline px-4 py-1.5 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <ProductFormModal
        open={formOpen}
        product={editingProduct}
        categories={categories}
        categoriesLoading={categoriesLoading}
        categoriesLoadError={categoriesLoadError}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          loadData();
          refreshStoreData();
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
