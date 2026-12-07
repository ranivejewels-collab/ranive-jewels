import { Banner } from '../models/Banner';
import { Category } from '../models/Category';
import { Collection } from '../models/Collection';
import { Inquiry } from '../models/Inquiry';
import { Product } from '../models/Product';
import { Review } from '../models/Review';
import { WhatsAppClick } from '../models/WhatsAppClick';

export async function recordWhatsAppClick(data: {
  type: 'product' | 'wishlist' | 'floating' | 'contact';
  productId?: string | null;
  productName?: string;
  productSku?: string;
  selectedColor?: string;
  selectedSize?: string;
  quantity?: number;
  pageUrl?: string;
  userAgent?: string;
}) {
  return WhatsAppClick.create({
    type: data.type,
    product: data.productId || null,
    productName: data.productName || '',
    productSku: data.productSku || '',
    selectedColor: data.selectedColor || '',
    selectedSize: data.selectedSize || '',
    quantity: data.quantity || 1,
    pageUrl: data.pageUrl || '',
    userAgent: data.userAgent || '',
  });
}

export async function getDashboardAnalytics() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalProducts,
    activeProducts,
    draftProducts,
    outOfStockProducts,
    newArrivalProducts,
    bestSellerProducts,
    totalMainCategories,
    totalSubcategories,
    totalCollections,
    activeBanners,
    pendingReviews,
    approvedReviews,
    totalWhatsAppClicks,
    recent30dClicks,
    clicksByType,
    topInquiredProducts,
    recentClicks,
    recentInquiries,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ status: 'active' }),
    Product.countDocuments({ status: 'draft' }),
    Product.countDocuments({ stockQuantity: { $lte: 0 } }),
    Product.countDocuments({ isNewArrival: true }),
    Product.countDocuments({ isBestSeller: true }),
    Category.countDocuments({ parentCategory: null }),
    Category.countDocuments({ parentCategory: { $ne: null } }),
    Collection.countDocuments(),
    Banner.countDocuments({ isActive: true }),
    Review.countDocuments({ isApproved: false }),
    Review.countDocuments({ isApproved: true }),
    WhatsAppClick.countDocuments(),
    WhatsAppClick.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    WhatsAppClick.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    WhatsAppClick.aggregate([
      { $match: { type: 'product', productName: { $ne: '' } } },
      {
        $group: {
          _id: '$productSku',
          productName: { $first: '$productName' },
          clicks: { $sum: 1 },
          lastClickedAt: { $max: '$createdAt' },
        },
      },
      { $sort: { clicks: -1 } },
      { $limit: 8 },
    ]),
    WhatsAppClick.find().sort({ createdAt: -1 }).limit(15).lean(),
    Inquiry.countDocuments(),
  ]);

  return {
    inventory: {
      totalProducts,
      activeProducts,
      draftProducts,
      outOfStockProducts,
      newArrivalProducts,
      bestSellerProducts,
      totalMainCategories,
      totalSubcategories,
      totalCollections,
      activeBanners,
      pendingReviews,
      approvedReviews,
      totalInquiries: recentInquiries,
    },
    whatsapp: {
      totalClicks: totalWhatsAppClicks,
      last30DaysClicks: recent30dClicks,
      clicksByType: clicksByType.map((c: { _id: string; count: number }) => ({
        type: c._id,
        count: c.count,
      })),
      topInquiredProducts,
      recentClicks,
    },
  };
}
