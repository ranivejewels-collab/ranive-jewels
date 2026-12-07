import { Router } from 'express';
import {
  getPublicSettings,
  updateAdminSettings,
} from '../controllers/settings.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { settingsUpdateSchema } from '../validators/settings.validator';

const router = Router();

router.get('/', getPublicSettings);
router.put('/', requireAdmin, validateBody(settingsUpdateSchema), updateAdminSettings);

export default router;
