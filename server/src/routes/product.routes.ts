import { Router } from 'express';
import {
  bulkStatusProductController,
  createProductController,
  deleteProductController,
  duplicateProductController,
  getAdminProductById,
  getPublicProductBySlug,
  listAdminProducts,
  listPublicProducts,
  updateProductController,
} from '../controllers/product.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { bulkStatusSchema, productSchema } from '../validators/product.validator';

const router = Router();

// Public
router.get('/', listPublicProducts);
router.get('/slug/:slug', getPublicProductBySlug);

// Admin
router.get('/admin/all', requireAdmin, listAdminProducts);
router.get('/admin/:id', requireAdmin, getAdminProductById);
router.post('/', requireAdmin, validateBody(productSchema), createProductController);
router.post('/:id/duplicate', requireAdmin, duplicateProductController);
router.patch(
  '/bulk-status',
  requireAdmin,
  validateBody(bulkStatusSchema),
  bulkStatusProductController
);
router.put('/:id', requireAdmin, validateBody(productSchema), updateProductController);
router.delete('/:id', requireAdmin, deleteProductController);

export default router;
