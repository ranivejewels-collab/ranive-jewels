import { Router } from 'express';
import {
  getAdminAnalyticsController,
  trackWhatsAppClickController,
} from '../controllers/analytics.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { whatsappClickSchema } from '../validators/common.validator';

const router = Router();

router.post('/whatsapp-click', validateBody(whatsappClickSchema), trackWhatsAppClickController);
router.get('/overview', requireAdmin, getAdminAnalyticsController);

export default router;
