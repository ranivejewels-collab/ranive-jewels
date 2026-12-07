import { Category, ICategory } from '../models/Category';
import { Product } from '../models/Product';
import { ApiError } from '../utils/ApiError';
import { slugify } from '../utils/slugify';

export interface CategoryTreeNode {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  parentCategory: string | null;
  displayOrder: number;
  isActive: boolean;
  showInNav: boolean;
  showOnHome: boolean;
  subcategories: CategoryTreeNode[];
}

async function generateUniqueCategorySlug(base: string, excludeId?: string): Promise<string> {
  const cleanBase = slugify(base) || 'category';
  let candidate = cleanBase;
  let counter = 1;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Category.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    candidate = `${cleanBase}-${counter++}`;
  }
}

export async function getCategoryTree(onlyActive = true): Promise<CategoryTreeNode[]> {
  const filter = onlyActive ? { isActive: true } : {};
  const categories = await Category.find(filter)
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  const map = new Map<string, CategoryTreeNode>();
  const roots: CategoryTreeNode[] = [];

  for (const cat of categories) {
    map.set(cat._id.toString(), {
      _id: cat._id.toString(),
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      imagePublicId: cat.imagePublicId,
      parentCategory: cat.parentCategory ? cat.parentCategory.toString() : null,
      displayOrder: cat.displayOrder,
      isActive: cat.isActive,
      showInNav: cat.showInNav,
      showOnHome: cat.showOnHome,
      subcategories: [],
    });
  }

  for (const node of map.values()) {
    if (node.parentCategory && map.has(node.parentCategory)) {
      map.get(node.parentCategory)!.subcategories.push(node);
    } else if (!node.parentCategory) {
      roots.push(node);
    }
  }

  return roots;
}

export async function getAllCategoriesFlat(onlyActive = false) {
  const filter = onlyActive ? { isActive: true } : {};
  return Category.find(filter)
    .populate('parentCategory', 'name slug')
    .sort({ displayOrder: 1, name: 1 })
    .lean();
}

export async function getCategoryBySlug(slug: string) {
  const category = await Category.findOne({ slug: slug.toLowerCase(), isActive: true })
    .populate('parentCategory', 'name slug')
    .lean();
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const subcategories = await Category.find({
    parentCategory: category._id,
    isActive: true,
  })
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  return { ...category, subcategories };
}

export async function createCategory(data: {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  imagePublicId?: string;
  parentCategory?: string | null;
  displayOrder?: number;
  isActive?: boolean;
  showInNav?: boolean;
  showOnHome?: boolean;
}): Promise<ICategory> {
  if (data.parentCategory) {
    const parent = await Category.findById(data.parentCategory).lean();
    if (!parent) {
      throw new ApiError(400, 'Selected parent category does not exist.');
    }
    if (parent.parentCategory) {
      throw new ApiError(400, 'Subcategories can only be nested one level under a main category.');
    }
  }

  const slug = await generateUniqueCategorySlug(data.slug || data.name);

  return Category.create({
    ...data,
    parentCategory: data.parentCategory || null,
    slug,
  });
}

export async function updateCategory(
  id: string,
  data: Partial<{
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    imagePublicId: string;
    parentCategory: string | null;
    displayOrder: number;
    isActive: boolean;
    showInNav: boolean;
    showOnHome: boolean;
  }>
) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (data.parentCategory !== undefined) {
    if (data.parentCategory === id) {
      throw new ApiError(400, 'A category cannot be its own parent.');
    }
    if (data.parentCategory) {
      const hasChildren = await Category.exists({ parentCategory: id });
      if (hasChildren) {
        throw new ApiError(400, 'Cannot turn a category with existing subcategories into a subcategory.');
      }
      const parent = await Category.findById(data.parentCategory).lean();
      if (!parent) {
        throw new ApiError(400, 'Selected parent category does not exist.');
      }
    }
    category.parentCategory = (data.parentCategory || null) as ICategory['parentCategory'];
  }

  if (data.name !== undefined) category.name = data.name;
  if (data.slug !== undefined || (data.name !== undefined && !data.slug)) {
    const targetSlugBase = data.slug || data.name || category.name;
    category.slug = await generateUniqueCategorySlug(targetSlugBase, id);
  }
  if (data.description !== undefined) category.description = data.description;
  if (data.imageUrl !== undefined) category.imageUrl = data.imageUrl;
  if (data.imagePublicId !== undefined) category.imagePublicId = data.imagePublicId;
  if (data.displayOrder !== undefined) category.displayOrder = data.displayOrder;
  if (data.isActive !== undefined) category.isActive = data.isActive;
  if (data.showInNav !== undefined) category.showInNav = data.showInNav;
  if (data.showOnHome !== undefined) category.showOnHome = data.showOnHome;

  await category.save();
  return category;
}

export async function reorderCategories(items: { id: string; displayOrder: number }[]) {
  const ops = items.map((item) => ({
    updateOne: {
      filter: { _id: item.id },
      update: { $set: { displayOrder: item.displayOrder } },
    },
  }));
  if (ops.length > 0) {
    await Category.bulkWrite(ops);
  }
}

export async function deleteCategory(id: string) {
  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const childCount = await Category.countDocuments({ parentCategory: id });
  if (childCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete "${category.name}" because it has ${childCount} subcategory(ies). Delete or reassign subcategories first.`
    );
  }

  const productCount = await Product.countDocuments({
    $or: [{ mainCategory: id }, { subCategory: id }],
  });
  if (productCount > 0) {
    throw new ApiError(
      409,
      `Cannot delete "${category.name}" because ${productCount} product(s) are assigned to it. Reassign those products first.`
    );
  }

  await category.deleteOne();
}
