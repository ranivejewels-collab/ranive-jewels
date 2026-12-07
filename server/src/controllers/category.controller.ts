import { NextFunction, Request, Response } from 'express';
import {
  createCategory,
  deleteCategory,
  getAllCategoriesFlat,
  getCategoryBySlug,
  getCategoryTree,
  reorderCategories,
  updateCategory,
} from '../services/category.service';

export async function listPublicCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tree = await getCategoryTree(true);
    res.status(200).json({ success: true, data: tree });
  } catch (err) {
    next(err);
  }
}

export async function getPublicCategoryBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const category = await getCategoryBySlug(String(req.params.slug));
    res.status(200).json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
}

export async function listAdminCategories(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [tree, flat] = await Promise.all([
      getCategoryTree(false),
      getAllCategoriesFlat(false),
    ]);
    res.status(200).json({ success: true, data: { tree, flat } });
  } catch (err) {
    next(err);
  }
}

export async function createCategoryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await createCategory(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateCategoryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await updateCategory(String(req.params.id), req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function reorderCategoriesController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await reorderCategories(req.body.items);
    res.status(200).json({ success: true, message: 'Categories reordered.' });
  } catch (err) {
    next(err);
  }
}

export async function deleteCategoryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await deleteCategory(String(req.params.id));
    res.status(200).json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
}
