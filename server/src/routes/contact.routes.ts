import { Router } from 'express';
import {
  listAdminInquiriesController,
  submitContactInquiryController,
  subscribeNewsletterController,
} from '../controllers/contact.controller';
import { requireAdmin } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import {
  contactInquirySchema,
  newsletterSchema,
} from '../validators/common.validator';

const router = Router();

router.post('/newsletter', validateBody(newsletterSchema), subscribeNewsletterController);
router.post('/inquiry', validateBody(contactInquirySchema), submitContactInquiryController);
router.get('/admin/all', requireAdmin, listAdminInquiriesController);

export default router;
