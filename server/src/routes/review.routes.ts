import { Router } from 'express';
import {
  createAdminReview,
  deleteReviewController,
  listAdminReviews,
  listPublicReviews,
  submitPublicReview,
  toggleReviewApproval,
} from '../controllers/review.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { reviewCreateSchema } from '../validators/common.validator';

const router = Router();

router.get('/', listPublicReviews);
router.post('/', validateBody(reviewCreateSchema), submitPublicReview);

router.get('/admin/all', requireAdmin, listAdminReviews);
router.post('/admin', requireAdmin, validateBody(reviewCreateSchema), createAdminReview);
router.patch('/:id/approval', requireAdmin, toggleReviewApproval);
router.delete('/:id', requireAdmin, deleteReviewController);

export default router;
