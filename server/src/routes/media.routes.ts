import { Router } from 'express';
import {
  addMediaUrlController,
  deleteMediaController,
  listMediaController,
  uploadMediaController,
} from '../controllers/media.controller';
import { requireAdmin } from '../middleware/auth';
import { uploadMiddleware } from '../middleware/upload';
import { validateBody } from '../middleware/validate';
import { mediaUrlSchema } from '../validators/common.validator';

const router = Router();

router.use(requireAdmin);
router.get('/', listMediaController);
router.post('/upload', uploadMiddleware.array('images', 10), uploadMediaController);
router.post('/url', validateBody(mediaUrlSchema), addMediaUrlController);
router.delete('/:id', deleteMediaController);

export default router;
