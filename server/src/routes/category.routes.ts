import { Router } from 'express';
import {
  createCategoryController,
  deleteCategoryController,
  getPublicCategoryBySlug,
  listAdminCategories,
  listPublicCategories,
  reorderCategoriesController,
  updateCategoryController,
} from '../controllers/category.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  categorySchema,
  reorderCategoriesSchema,
} from '../validators/category.validator';

const router = Router();

// Public
router.get('/', listPublicCategories);
router.get('/slug/:slug', getPublicCategoryBySlug);

// Admin
router.get('/admin/all', requireAdmin, listAdminCategories);
router.post('/', requireAdmin, validateBody(categorySchema), createCategoryController);
router.patch(
  '/reorder',
  requireAdmin,
  validateBody(reorderCategoriesSchema),
  reorderCategoriesController
);
router.put(
  '/:id',
  requireAdmin,
  validateBody(categorySchema.partial()),
  updateCategoryController
);
router.delete('/:id', requireAdmin, deleteCategoryController);

export default router;
