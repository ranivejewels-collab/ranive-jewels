import { Router } from 'express';
import authRoutes from './auth.routes';
import categoryRoutes from './category.routes';
import productRoutes from './product.routes';
import collectionRoutes from './collection.routes';
import bannerRoutes from './banner.routes';
import reviewRoutes from './review.routes';
import settingsRoutes from './settings.routes';
import mediaRoutes from './media.routes';
import analyticsRoutes from './analytics.routes';
import contactRoutes from './contact.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    brand: 'RANIVE',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/collections', collectionRoutes);
router.use('/banners', bannerRoutes);
router.use('/reviews', reviewRoutes);
router.use('/settings', settingsRoutes);
router.use('/media', mediaRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/contact', contactRoutes);

export default router;
