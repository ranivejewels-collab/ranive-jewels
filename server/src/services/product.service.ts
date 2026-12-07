import { Types } from 'mongoose';
import { Category } from '../models/Category';
import { Product, IProductImage, IColorVariant } from '../models/Product';
import { Collection } from '../models/Collection';
import { ApiError } from '../utils/ApiError';
import { slugify } from '../utils/slugify';
import { generateSku } from '../utils/sku';

async function generateUniqueProductSlug(base: string, excludeId?: string): Promise<string> {
  const cleanBase = slugify(base) || 'product';
  let candidate = cleanBase;
  let counter = 1;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) query._id = { $ne: excludeId };
    const exists = await Product.findOne(query).select('_id').lean();
    if (!exists) return candidate;
    candidate = `${cleanBase}-${counter++}`;
  }
}

async function generateUniqueSku(categoryName: string): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const candidate = generateSku(categoryName);
    const exists = await Product.findOne({ sku: candidate }).select('_id').lean();
    if (!exists) return candidate;
  }
  return `RNV-${Date.now()}`;
}

async function validateCategoryAssignment(mainCategoryId: string, subCategoryId?: string | null) {
  const mainCategory = await Category.findById(mainCategoryId).lean();
  if (!mainCategory) {
    throw new ApiError(400, 'Selected main category does not exist.');
  }
  if (mainCategory.parentCategory) {
    throw new ApiError(400, 'Selected main category must be a top-level category.');
  }

  if (subCategoryId) {
    const subCategory = await Category.findById(subCategoryId).lean();
    if (!subCategory) {
      throw new ApiError(400, 'Selected subcategory does not exist.');
    }
    if (subCategory.parentCategory?.toString() !== mainCategory._id.toString()) {
      throw new ApiError(400, 'Selected subcategory does not belong to the main category.');
    }
  }

  return mainCategory;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string; // slug or ObjectId
  subCategory?: string; // slug or ObjectId
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  inStock?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  status?: 'active' | 'draft' | 'all';
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'discount' | 'name_asc';
}

export async function queryProducts(params: ProductQueryParams, isAdmin = false) {
  const page = Math.max(1, Number(params.page || 1));
  const limit = Math.min(50, Math.max(1, Number(params.limit || 12)));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  // Public site strictly returns active products only
  if (!isAdmin) {
    filter.status = 'active';
  } else if (params.status && params.status !== 'all') {
    filter.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const regex = new RegExp(params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { name: regex },
      { sku: regex },
      { shortDescription: regex },
    ];
  }

  if (params.category) {
    if (Types.ObjectId.isValid(params.category)) {
      filter.mainCategory = new Types.ObjectId(params.category);
    } else {
      const cat = await Category.findOne({ slug: params.category.toLowerCase() })
        .select('_id parentCategory')
        .lean();
      if (cat) {
        if (cat.parentCategory) {
          filter.subCategory = cat._id;
        } else {
          filter.mainCategory = cat._id;
        }
      } else {
        return {
          items: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
          availableColors: [],
        };
      }
    }
  }

  if (params.subCategory) {
    if (Types.ObjectId.isValid(params.subCategory)) {
      filter.subCategory = new Types.ObjectId(params.subCategory);
    } else {
      const subCat = await Category.findOne({ slug: params.subCategory.toLowerCase() })
        .select('_id')
        .lean();
      if (subCat) {
        filter.subCategory = subCat._id;
      } else {
        return {
          items: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
          availableColors: [],
        };
      }
    }
  }

  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (params.minPrice !== undefined && !Number.isNaN(Number(params.minPrice))) {
      priceFilter.$gte = Number(params.minPrice);
    }
    if (params.maxPrice !== undefined && !Number.isNaN(Number(params.maxPrice))) {
      priceFilter.$lte = Number(params.maxPrice);
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.sellingPrice = priceFilter;
    }
  }

  if (params.color && params.color.trim()) {
    filter['colorVariants.name'] = new RegExp(`^${params.color.trim()}$`, 'i');
  }

  if (params.inStock) {
    filter.stockQuantity = { $gt: 0 };
  }

  if (params.isNewArrival) filter.isNewArrival = true;
  if (params.isBestSeller) filter.isBestSeller = true;
  if (params.isFeatured) filter.isFeatured = true;

  let sortStage: Record<string, 1 | -1> = { createdAt: -1 };
  switch (params.sort) {
    case 'price_asc':
      sortStage = { sellingPrice: 1, createdAt: -1 };
      break;
    case 'price_desc':
      sortStage = { sellingPrice: -1, createdAt: -1 };
      break;
    case 'discount':
      sortStage = { discountPercentage: -1, createdAt: -1 };
      break;
    case 'name_asc':
      sortStage = { name: 1 };
      break;
    default:
      sortStage = { createdAt: -1 };
  }

  const [items, total, colorAgg] = await Promise.all([
    Product.find(filter)
      .populate('mainCategory', 'name slug')
      .populate('subCategory', 'name slug')
      .sort(sortStage)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
    Product.aggregate([
      { $match: !isAdmin ? { status: 'active' } : {} },
      { $unwind: '$colorVariants' },
      { $group: { _id: '$colorVariants.name', hex: { $first: '$colorVariants.hex' } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    availableColors: colorAgg.map((c: { _id: string; hex: string }) => ({
      name: c._id,
      hex: c.hex,
    })),
  };
}

export async function getProductBySlug(slug: string, includeDraft = false) {
  const filter: Record<string, unknown> = { slug: slug.toLowerCase() };
  if (!includeDraft) filter.status = 'active';

  const product = await Product.findOne(filter)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .lean();

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const [related, similar] = await Promise.all([
    Product.find({
      _id: { $ne: product._id },
      status: 'active',
      mainCategory: product.mainCategory._id || product.mainCategory,
    })
      .populate('mainCategory', 'name slug')
      .populate('subCategory', 'name slug')
      .sort({ isBestSeller: -1, createdAt: -1 })
      .limit(4)
      .lean(),
    Product.find({
      _id: { $ne: product._id },
      status: 'active',
      ...(product.subCategory
        ? { subCategory: product.subCategory._id || product.subCategory }
        : { mainCategory: product.mainCategory._id || product.mainCategory }),
    })
      .populate('mainCategory', 'name slug')
      .populate('subCategory', 'name slug')
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
  ]);

  return { product, related, similar };
}

export async function getProductById(id: string) {
  const product = await Product.findById(id)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .lean();
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  return product;
}

export async function createProduct(data: {
  name: string;
  sku?: string;
  slug?: string;
  mainCategory: string;
  subCategory?: string | null;
  shortDescription?: string;
  fullDescription?: string;
  regularPrice: number;
  sellingPrice: number;
  images?: IProductImage[];
  colorVariants?: IColorVariant[];
  sizeVariants?: string[];
  stockQuantity?: number;
  stockStatus?: 'in_stock' | 'out_of_stock' | 'low_stock';
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  status?: 'active' | 'draft';
  seoTitle?: string;
  seoDescription?: string;
}) {
  const mainCat = await validateCategoryAssignment(data.mainCategory, data.subCategory);

  const sku = data.sku?.trim()
    ? data.sku.trim().toUpperCase()
    : await generateUniqueSku(mainCat.name);

  const existingSku = await Product.findOne({ sku }).select('_id').lean();
  if (existingSku) {
    throw new ApiError(409, `SKU "${sku}" already exists.`);
  }

  const slug = await generateUniqueProductSlug(data.slug || data.name);

  const product = await Product.create({
    ...data,
    sku,
    slug,
    subCategory: data.subCategory || null,
  });

  return Product.findById(product._id)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .lean();
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (data.mainCategory !== undefined || data.subCategory !== undefined) {
    const mainCategoryId =
      data.mainCategory !== undefined ? String(data.mainCategory) : product.mainCategory.toString();
    const subCategoryId =
      data.subCategory !== undefined
        ? data.subCategory
          ? String(data.subCategory)
          : null
        : product.subCategory?.toString() || null;
    await validateCategoryAssignment(mainCategoryId, subCategoryId);
  }

  if (typeof data.sku === 'string' && data.sku.trim()) {
    const normalizedSku = data.sku.trim().toUpperCase();
    const existing = await Product.findOne({
      sku: normalizedSku,
      _id: { $ne: id },
    })
      .select('_id')
      .lean();
    if (existing) {
      throw new ApiError(409, `SKU "${normalizedSku}" is already assigned to another product.`);
    }
    product.sku = normalizedSku;
  }

  if (typeof data.slug === 'string' && data.slug.trim()) {
    product.slug = await generateUniqueProductSlug(data.slug, id);
  } else if (typeof data.name === 'string' && data.name !== product.name && !data.slug) {
    product.slug = await generateUniqueProductSlug(data.name, id);
  }

  const allowedFields = [
    'name',
    'mainCategory',
    'subCategory',
    'shortDescription',
    'fullDescription',
    'regularPrice',
    'sellingPrice',
    'images',
    'colorVariants',
    'sizeVariants',
    'stockQuantity',
    'stockStatus',
    'isNewArrival',
    'isBestSeller',
    'isFeatured',
    'status',
    'seoTitle',
    'seoDescription',
  ] as const;

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      if (field === 'subCategory' && !data[field]) {
        product.subCategory = null;
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (product as any)[field] = data[field];
      }
    }
  }

  await product.save();
  return Product.findById(product._id)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .lean();
}

export async function duplicateProduct(id: string) {
  const source = await Product.findById(id).populate('mainCategory', 'name').lean();
  if (!source) {
    throw new ApiError(404, 'Source product not found.');
  }

  const categoryName =
    typeof source.mainCategory === 'object' && 'name' in source.mainCategory
      ? String(source.mainCategory.name)
      : 'GEN';

  const newName = `${source.name} (Copy)`;
  const [slug, sku] = await Promise.all([
    generateUniqueProductSlug(newName),
    generateUniqueSku(categoryName),
  ]);

  const copy = await Product.create({
    name: newName,
    sku,
    slug,
    mainCategory:
      typeof source.mainCategory === 'object' && '_id' in source.mainCategory
        ? source.mainCategory._id
        : source.mainCategory,
    subCategory: source.subCategory || null,
    shortDescription: source.shortDescription,
    fullDescription: source.fullDescription,
    regularPrice: source.regularPrice,
    sellingPrice: source.sellingPrice,
    images: source.images.map((img) => ({
      url: img.url,
      publicId: img.publicId,
      alt: img.alt,
      isMain: img.isMain,
      order: img.order,
    })),
    colorVariants: source.colorVariants,
    sizeVariants: source.sizeVariants,
    stockQuantity: source.stockQuantity,
    isNewArrival: source.isNewArrival,
    isBestSeller: source.isBestSeller,
    isFeatured: source.isFeatured,
    status: 'draft', // Always duplicate as draft for safety
    seoTitle: source.seoTitle,
    seoDescription: source.seoDescription,
  });

  return Product.findById(copy._id)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .lean();
}

export async function bulkUpdateProductStatus(ids: string[], status: 'active' | 'draft') {
  const result = await Product.updateMany(
    { _id: { $in: ids } },
    { $set: { status } }
  );
  return { modifiedCount: result.modifiedCount };
}

export async function deleteProduct(id: string) {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  // Remove product reference from any collections
  await Collection.updateMany(
    { products: product._id },
    { $pull: { products: product._id } }
  );

  await product.deleteOne();
}
