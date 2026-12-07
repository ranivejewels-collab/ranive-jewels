import {
  ArrowLeft,
  ArrowRight,
  Image as ImageIcon,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { CategoryNode, ColorVariant, Product, ProductImage } from '../../types';
import { optimizeImageUrl } from '../../utils/image';
import { MediaPickerModal } from './MediaPickerModal';

interface ProductFormModalProps {
  open: boolean;
  product: Product | null;
  categories: CategoryNode[];
  categoriesLoading: boolean;
  categoriesLoadError: boolean;
  onClose: () => void;
  onSaved: () => void;
}

type TabKey = 'general' | 'pricing' | 'images' | 'variants' | 'seo';

export function ProductFormModal({
  open,
  product,
  categories,
  categoriesLoading,
  categoriesLoadError,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const { showToast } = useToast();
  const [tab, setTab] = useState<TabKey>('general');
  const [saving, setSaving] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [slug, setSlug] = useState('');
  const [mainCategory, setMainCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [regularPrice, setRegularPrice] = useState<number>(0);
  const [sellingPrice, setSellingPrice] = useState<number>(0);
  const [stockQuantity, setStockQuantity] = useState<number>(0);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<'active' | 'draft'>('draft');
  const [images, setImages] = useState<ProductImage[]>([]);
  const [colorVariants, setColorVariants] = useState<ColorVariant[]>([]);
  const [sizeVariants, setSizeVariants] = useState<string[]>([]);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  // Quick input helpers
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#7E5736');
  const [newSizeInput, setNewSizeInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');

  useEffect(() => {
    if (!open) return;
    setTab('general');
    if (product) {
      setName(product.name);
      setSku(product.sku);
      setSlug(product.slug);
      setMainCategory(
        typeof product.mainCategory === 'object'
          ? product.mainCategory._id
          : product.mainCategory
      );
      setSubCategory(
        product.subCategory
          ? typeof product.subCategory === 'object'
            ? product.subCategory._id
            : product.subCategory
          : ''
      );
      setShortDescription(product.shortDescription || '');
      setFullDescription(product.fullDescription || '');
      setRegularPrice(product.regularPrice || 0);
      setSellingPrice(product.sellingPrice || 0);
      setStockQuantity(product.stockQuantity || 0);
      setIsNewArrival(Boolean(product.isNewArrival));
      setIsBestSeller(Boolean(product.isBestSeller));
      setIsFeatured(Boolean(product.isFeatured));
      setStatus(product.status);
      setImages(product.images || []);
      setColorVariants(product.colorVariants || []);
      setSizeVariants(product.sizeVariants || []);
      setSeoTitle(product.seoTitle || '');
      setSeoDescription(product.seoDescription || '');
    } else {
      setName('');
      setSku('');
      setSlug('');
      setMainCategory(
        categories.find((category) => !category.parentCategory && category.isActive)?._id || ''
      );
      setSubCategory('');
      setShortDescription('');
      setFullDescription('');
      setRegularPrice(0);
      setSellingPrice(0);
      setStockQuantity(0);
      setIsNewArrival(false);
      setIsBestSeller(false);
      setIsFeatured(false);
      setStatus('draft');
      setImages([]);
      setColorVariants([]);
      setSizeVariants([]);
      setSeoTitle('');
      setSeoDescription('');
    }
  }, [open, product, categories]);

  if (!open) return null;

  const mainCategories = categories.filter(
    (category) => !category.parentCategory && (product || category.isActive)
  );
  const selectedMainCatObj = mainCategories.find((category) => category._id === mainCategory);
  const subCategories = (selectedMainCatObj?.subcategories || []).filter(
    (category) => product || category.isActive
  );

  const computedDiscount =
    regularPrice > 0 && sellingPrice >= 0 && sellingPrice <= regularPrice
      ? Math.round(((regularPrice - sellingPrice) / regularPrice) * 100)
      : 0;

  const setMainImage = (idx: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isMain: i === idx,
      }))
    );
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setImages(copy.map((img, i) => ({ ...img, order: i })));
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== idx);
      if (filtered.length > 0 && !filtered.some((i) => i.isMain)) {
        filtered[0].isMain = true;
      }
      return filtered.map((img, i) => ({ ...img, order: i }));
    });
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        url: imageUrlInput.trim(),
        publicId: '',
        alt: name || 'Product image',
        isMain: prev.length === 0,
        order: prev.length,
      },
    ]);
    setImageUrlInput('');
  };

  const handleAddColor = () => {
    if (!newColorName.trim()) return;
    setColorVariants((prev) => [
      ...prev,
      { name: newColorName.trim(), hex: newColorHex },
    ]);
    setNewColorName('');
  };

  const handleAddSize = () => {
    if (!newSizeInput.trim()) return;
    if (!sizeVariants.includes(newSizeInput.trim())) {
      setSizeVariants((prev) => [...prev, newSizeInput.trim()]);
    }
    setNewSizeInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required', 'error');
      setTab('general');
      return;
    }
    if (categoriesLoading || categoriesLoadError) return;
    if (mainCategories.length === 0) {
      showToast('No active main categories are available. Activate a main category before saving.', 'error');
      setTab('general');
      return;
    }
    if (!mainCategory) {
      showToast('Main category is required', 'error');
      setTab('general');
      return;
    }
    if (regularPrice > 0 && sellingPrice > regularPrice) {
      showToast('Selling price cannot exceed regular price', 'error');
      setTab('pricing');
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim() || undefined,
      slug: slug.trim() || undefined,
      mainCategory,
      subCategory: subCategory || null,
      shortDescription,
      fullDescription,
      regularPrice: Number(regularPrice),
      sellingPrice: Number(sellingPrice),
      stockQuantity: Number(stockQuantity),
      isNewArrival,
      isBestSeller,
      isFeatured,
      status,
      images: images.map((img, i) => ({ ...img, order: i })),
      colorVariants,
      sizeVariants,
      seoTitle,
      seoDescription,
    };

    try {
      setSaving(true);
      if (product) {
        await adminApi.updateProduct(product._id, payload);
        showToast('Product updated successfully', 'success');
      } else {
        await adminApi.createProduct(payload);
        showToast('Product created successfully', 'success');
      }
      onSaved();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'general', label: 'General Info' },
    { key: 'pricing', label: 'Pricing & Stock' },
    { key: 'images', label: `Images (${images.length})` },
    { key: 'variants', label: 'Variants' },
    { key: 'seo', label: 'SEO' },
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
        <form
          onSubmit={handleSubmit}
          className="flex max-h-[92vh] w-full max-w-4xl flex-col bg-white shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-ranive-border px-6 py-4">
            <h2 className="font-serif text-2xl text-ranive-text">
              {product ? `Edit: ${product.name}` : 'Add New Product'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-ranive-muted hover:text-ranive-text"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap border-b border-ranive-border bg-ranive-ivory/60 px-6">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`border-b-2 px-4 py-3 text-xs font-medium uppercase tracking-wider transition ${
                  tab === t.key
                    ? 'border-ranive-primary text-ranive-primary'
                    : 'border-transparent text-ranive-muted hover:text-ranive-text'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {tab === 'general' && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Product Name *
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
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      SKU (Auto-generated if blank)
                    </label>
                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="e.g. RNV-JEW-0005"
                      className="input-luxury"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Main Category *
                    </label>
                    <select
                      value={mainCategory}
                      disabled={categoriesLoading || categoriesLoadError || mainCategories.length === 0}
                      onChange={(e) => {
                        setMainCategory(e.target.value);
                        setSubCategory('');
                      }}
                      className="input-luxury"
                    >
                      <option value="">
                        {categoriesLoading
                          ? 'Loading categories...'
                          : categoriesLoadError
                            ? 'Categories could not be loaded'
                            : mainCategories.length === 0
                              ? 'No active main categories available'
                              : 'Select Category'}
                      </option>
                      {mainCategories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Subcategory
                    </label>
                    <select
                      value={subCategory}
                      disabled={!mainCategory || categoriesLoading || categoriesLoadError}
                      onChange={(e) => setSubCategory(e.target.value)}
                      className="input-luxury"
                    >
                      <option value="">None</option>
                      {subCategories.map((sub) => (
                        <option key={sub._id} value={sub._id}>
                          {sub.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Publish Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as 'active' | 'draft')}
                      className="input-luxury"
                    >
                      <option value="draft">Draft (Hidden)</option>
                      <option value="active">Active (Published)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    className="input-luxury"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                    Full Description &amp; Specifications
                  </label>
                  <textarea
                    rows={5}
                    value={fullDescription}
                    onChange={(e) => setFullDescription(e.target.value)}
                    className="input-luxury"
                  />
                </div>

                <div className="flex flex-wrap gap-6 pt-2">
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isNewArrival}
                      onChange={(e) => setIsNewArrival(e.target.checked)}
                      className="h-4 w-4 accent-ranive-primary"
                    />
                    New Arrival
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isBestSeller}
                      onChange={(e) => setIsBestSeller(e.target.checked)}
                      className="h-4 w-4 accent-ranive-primary"
                    />
                    Best Seller
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="h-4 w-4 accent-ranive-primary"
                    />
                    Featured Product
                  </label>
                </div>
              </>
            )}

            {tab === 'pricing' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Regular Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={regularPrice}
                      onChange={(e) => setRegularPrice(Number(e.target.value))}
                      className="input-luxury"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Selling Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(Number(e.target.value))}
                      className="input-luxury"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                      Auto Discount (%)
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`${computedDiscount}%`}
                      className="input-luxury bg-ranive-ivory text-ranive-primary font-semibold"
                    />
                  </div>
                </div>

                <div className="max-w-xs">
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Math.max(0, Number(e.target.value)))}
                    className="input-luxury"
                  />
                  <p className="mt-1.5 text-xs text-ranive-muted">
                    Status updates automatically: 0 = Out of Stock, 1–5 = Low Stock, 6+ = In Stock.
                  </p>
                </div>
              </div>
            )}

            {tab === 'images' && (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setMediaOpen(true)}
                    className="btn-primary"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Upload / Select from Media Library
                  </button>

                  <div className="flex flex-1 min-w-[240px] gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="input-luxury flex-1"
                    />
                    <button type="button" onClick={handleAddImageUrl} className="btn-outline">
                      Add URL
                    </button>
                  </div>
                </div>

                {images.length === 0 ? (
                  <p className="border border-dashed border-ranive-border py-12 text-center text-sm text-ranive-muted">
                    No images added yet. Upload via Cloudinary or select from Media Library.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                    {images.map((img, idx) => (
                      <div
                        key={`${img.url}-${idx}`}
                        className={`border p-2 ${
                          img.isMain ? 'border-ranive-primary bg-ranive-ivory' : 'border-ranive-border'
                        }`}
                      >
                        <div className="aspect-square overflow-hidden bg-ranive-cream">
                          <img
                            src={optimizeImageUrl(img.url, 320)}
                            alt={img.alt || name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => setMainImage(idx)}
                            title="Set as main image"
                            className={`flex items-center gap-1 px-1.5 py-1 text-[10px] uppercase ${
                              img.isMain
                                ? 'bg-ranive-primary text-white'
                                : 'text-ranive-muted hover:text-ranive-primary'
                            }`}
                          >
                            <Star className="h-3 w-3" />
                            {img.isMain ? 'Main' : 'Set Main'}
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveImage(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 text-ranive-muted disabled:opacity-30"
                              aria-label="Move left"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveImage(idx, 1)}
                              disabled={idx === images.length - 1}
                              className="p-1 text-ranive-muted disabled:opacity-30"
                              aria-label="Move right"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="p-1 text-rose-600"
                              aria-label="Remove image"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'variants' && (
              <div className="space-y-6">
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ranive-text">
                    Colour Variants
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="e.g. Antique Gold"
                      className="input-luxury max-w-xs"
                    />
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="h-10 w-12 cursor-pointer border border-ranive-border bg-white p-1"
                    />
                    <button type="button" onClick={handleAddColor} className="btn-outline">
                      <Plus className="h-4 w-4" />
                      Add Colour
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {colorVariants.map((c, idx) => (
                      <span
                        key={`${c.name}-${idx}`}
                        className="inline-flex items-center gap-2 border border-ranive-border bg-ranive-ivory px-3 py-1 text-xs"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/20"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                        <button
                          type="button"
                          onClick={() =>
                            setColorVariants((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="text-ranive-muted hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ranive-text">
                    Size Variants
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSizeInput}
                      onChange={(e) => setNewSizeInput(e.target.value)}
                      placeholder="e.g. Free Size, 38mm, Medium"
                      className="input-luxury max-w-xs"
                    />
                    <button type="button" onClick={handleAddSize} className="btn-outline">
                      <Plus className="h-4 w-4" />
                      Add Size
                    </button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {sizeVariants.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-2 border border-ranive-border bg-ranive-ivory px-3 py-1 text-xs"
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() =>
                            setSizeVariants((prev) => prev.filter((item) => item !== s))
                          }
                          className="text-ranive-muted hover:text-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'seo' && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                    URL Slug (Auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="heart-necklace"
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                    SEO Title
                  </label>
                  <input
                    type="text"
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ranive-text">
                    SEO Meta Description
                  </label>
                  <textarea
                    rows={3}
                    value={seoDescription}
                    onChange={(e) => setSeoDescription(e.target.value)}
                    className="input-luxury"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-ranive-border px-6 py-4">
            <button type="button" onClick={onClose} className="btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || categoriesLoading || categoriesLoadError || mainCategories.length === 0}
              className="btn-primary"
            >
              {saving ? 'Saving...' : product ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        multiple
        folder="ranive/products"
        onClose={() => setMediaOpen(false)}
        onSelect={(chosen) => {
          setImages((prev) => [
            ...prev,
            ...chosen.map((c, idx) => ({
              url: c.url,
              publicId: c.publicId,
              alt: c.alt || name || 'Product image',
              isMain: prev.length === 0 && idx === 0,
              order: prev.length + idx,
            })),
          ]);
        }}
      />
    </>
  );
}
