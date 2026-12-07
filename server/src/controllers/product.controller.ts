import { NextFunction, Request, Response } from 'express';
import {
  bulkUpdateProductStatus,
  createProduct,
  deleteProduct,
  duplicateProduct,
  getProductById,
  getProductBySlug,
  queryProducts,
  updateProduct,
} from '../services/product.service';

export async function listPublicProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const q = req.query;
    const result = await queryProducts(
      {
        page: q.page ? Number(q.page) : 1,
        limit: q.limit ? Number(q.limit) : 12,
        search: q.search ? String(q.search) : undefined,
        category: q.category ? String(q.category) : undefined,
        subCategory: q.subCategory ? String(q.subCategory) : undefined,
        minPrice: q.minPrice !== undefined && q.minPrice !== '' ? Number(q.minPrice) : undefined,
        maxPrice: q.maxPrice !== undefined && q.maxPrice !== '' ? Number(q.maxPrice) : undefined,
        color: q.color ? String(q.color) : undefined,
        inStock: q.inStock === 'true',
        isNewArrival: q.isNewArrival === 'true',
        isBestSeller: q.isBestSeller === 'true',
        isFeatured: q.isFeatured === 'true',
        sort: (q.sort as 'newest' | 'price_asc' | 'price_desc' | 'discount' | 'name_asc') || 'newest',
      },
      false
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getPublicProductBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await getProductBySlug(String(req.params.slug), false);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function listAdminProducts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const q = req.query;
    const result = await queryProducts(
      {
        page: q.page ? Number(q.page) : 1,
        limit: q.limit ? Number(q.limit) : 20,
        search: q.search ? String(q.search) : undefined,
        category: q.category ? String(q.category) : undefined,
        subCategory: q.subCategory ? String(q.subCategory) : undefined,
        status: (q.status as 'active' | 'draft' | 'all') || 'all',
        isNewArrival: q.isNewArrival === 'true' ? true : undefined,
        isBestSeller: q.isBestSeller === 'true' ? true : undefined,
        sort: (q.sort as 'newest' | 'price_asc' | 'price_desc') || 'newest',
      },
      true
    );
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getAdminProductById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await getProductById(String(req.params.id));
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

export async function createProductController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await createProduct(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateProductController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await updateProduct(String(req.params.id), req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function duplicateProductController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const duplicated = await duplicateProduct(String(req.params.id));
    res.status(201).json({ success: true, data: duplicated });
  } catch (err) {
    next(err);
  }
}

export async function bulkStatusProductController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await bulkUpdateProductStatus(req.body.ids, req.body.status);
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function deleteProductController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteProduct(String(req.params.id));
    res.status(200).json({ success: true, message: 'Product deleted.' });
  } catch (err) {
    next(err);
  }
}
