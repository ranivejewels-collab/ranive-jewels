import { Router } from 'express';
import {
  createCollectionController,
  deleteCollectionController,
  listAdminCollections,
  listPublicCollections,
  updateCollectionController,
} from '../controllers/collection.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { collectionSchema } from '../validators/common.validator';

const router = Router();

router.get('/', listPublicCollections);
router.get('/admin/all', requireAdmin, listAdminCollections);
router.post('/', requireAdmin, validateBody(collectionSchema), createCollectionController);
router.put('/:id', requireAdmin, validateBody(collectionSchema), updateCollectionController);
router.delete('/:id', requireAdmin, deleteCollectionController);

export default router;
