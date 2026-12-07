import { z } from 'zod';

export const settingsUpdateSchema = z.object({
  websiteName: z.string().trim().min(1).max(100).optional(),
  tagline: z.string().trim().max(200).optional(),
  logoUrl: z.string().trim().optional(),
  logoPublicId: z.string().trim().optional(),
  faviconUrl: z.string().trim().optional(),
  faviconPublicId: z.string().trim().optional(),
  whatsappNumber: z.string().trim().max(25).optional(),
  whatsappDefaultMessage: z.string().trim().max(1000).optional(),
  whatsappProductTemplate: z.string().trim().max(2000).optional(),
  whatsappWishlistTemplate: z.string().trim().max(2000).optional(),
  contactEmail: z.string().trim().max(150).optional(),
  contactNumber: z.string().trim().max(40).optional(),
  businessAddress: z.string().trim().max(400).optional(),
  businessHours: z.string().trim().max(200).optional(),
  instagramUrl: z.string().trim().max(300).optional(),
  facebookUrl: z.string().trim().max(300).optional(),
  pinterestUrl: z.string().trim().max(300).optional(),
  instagramGallery: z
    .array(
      z.object({
        imageUrl: z.string().trim().url(),
        imagePublicId: z.string().trim().optional().default(''),
        postUrl: z.string().trim().optional().default(''),
        caption: z.string().trim().optional().default(''),
      })
    )
    .optional(),
  announcementBar: z
    .object({
      enabled: z.boolean(),
      text: z.string().trim().max(300),
      link: z.string().trim().max(300).optional().default('/shop'),
    })
    .optional(),
  homepageConfig: z
    .object({
      showHero: z.boolean(),
      heroSlideDuration: z.coerce.number().int().min(1500).max(20000),
      showCategories: z.boolean(),
      showNewArrivals: z.boolean(),
      newArrivalsLimit: z.coerce.number().int().min(1).max(24),
      showBestSellers: z.boolean(),
      bestSellersLimit: z.coerce.number().int().min(1).max(24),
      showCollections: z.boolean(),
      showPromoBanner: z.boolean(),
      showTrending: z.boolean(),
      trendingLimit: z.coerce.number().int().min(1).max(24),
      showReviews: z.boolean(),
      showInstagram: z.boolean(),
      showNewsletter: z.boolean(),
    })
    .optional(),
  footerContent: z
    .object({
      aboutText: z.string().trim().max(600),
      copyrightText: z.string().trim().max(200),
    })
    .optional(),
  currency: z
    .object({
      code: z.string().trim().min(1).max(10),
      symbol: z.string().trim().min(1).max(5),
    })
    .optional(),
  seoDefaults: z
    .object({
      title: z.string().trim().max(160),
      description: z.string().trim().max(320),
      ogImage: z.string().trim().optional().default(''),
    })
    .optional(),
  trackingEnabled: z.boolean().optional(),
});
