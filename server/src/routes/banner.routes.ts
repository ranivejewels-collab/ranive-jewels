import { Router } from 'express';
import {
  createBannerController,
  deleteBannerController,
  listAdminBanners,
  listPublicBanners,
  updateBannerController,
} from '../controllers/banner.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { bannerSchema } from '../validators/common.validator';

const router = Router();

router.get('/', listPublicBanners);
router.get('/admin/all', requireAdmin, listAdminBanners);
router.post('/', requireAdmin, validateBody(bannerSchema), createBannerController);
router.put('/:id', requireAdmin, validateBody(bannerSchema), updateBannerController);
router.delete('/:id', requireAdmin, deleteBannerController);

export default router;
