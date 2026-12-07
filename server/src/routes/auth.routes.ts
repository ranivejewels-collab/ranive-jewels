import { Router } from 'express';
import {
  changePasswordController,
  loginController,
  logoutController,
  meController,
  updateProfileController,
} from '../controllers/auth.controller';
import { requireAdmin } from '../middleware/auth';
import { loginLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/validate';
import {
  changePasswordSchema,
  loginSchema,
  updateProfileSchema,
} from '../validators/auth.validator';

const router = Router();

router.post('/login', loginLimiter, validateBody(loginSchema), loginController);
router.post('/logout', logoutController);
router.get('/me', requireAdmin, meController);
router.put('/profile', requireAdmin, validateBody(updateProfileSchema), updateProfileController);
router.put(
  '/change-password',
  requireAdmin,
  validateBody(changePasswordSchema),
  changePasswordController
);

export default router;
