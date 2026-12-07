import { z } from 'zod';

export const collectionSchema = z.object({
  name: z.string().trim().min(1, 'Collection name is required').max(120),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(1000).optional().default(''),
  imageUrl: z.string().trim().optional().default(''),
  imagePublicId: z.string().trim().optional().default(''),
  products: z.array(z.string().trim()).optional().default([]),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const bannerSchema = z.object({
  type: z.enum(['hero', 'promotional']).default('hero'),
  title: z.string().trim().min(1, 'Banner title is required').max(160),
  subtitle: z.string().trim().max(200).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
  buttonText: z.string().trim().max(60).optional().default('Shop Now'),
  buttonLink: z.string().trim().max(300).optional().default('/shop'),
  imageUrl: z.string().trim().url('A valid banner image URL is required'),
  imagePublicId: z.string().trim().optional().default(''),
  mobileImageUrl: z.string().trim().optional().default(''),
  mobileImagePublicId: z.string().trim().optional().default(''),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  slideDuration: z.coerce.number().int().min(1500).max(20000).optional().default(5000),
  isActive: z.boolean().optional().default(true),
});

export const reviewCreateSchema = z.object({
  customerName: z.string().trim().min(2, 'Name is required').max(100),
  rating: z.coerce.number().int().min(1).max(5),
  reviewText: z.string().trim().min(5, 'Please share your experience').max(1200),
  product: z.string().trim().nullable().optional().default(null),
  location: z.string().trim().max(100).optional().default(''),
  isApproved: z.boolean().optional(),
});

export const mediaUrlSchema = z.object({
  url: z.string().trim().url('Please enter a valid image URL'),
  fileName: z.string().trim().max(120).optional().default('external-image'),
  altText: z.string().trim().max(200).optional().default(''),
  folder: z.string().trim().max(80).optional().default('ranive/external'),
});

export const whatsappClickSchema = z.object({
  type: z.enum(['product', 'wishlist', 'floating', 'contact']),
  productId: z.string().trim().nullable().optional().default(null),
  productName: z.string().trim().max(200).optional().default(''),
  productSku: z.string().trim().max(80).optional().default(''),
  selectedColor: z.string().trim().max(80).optional().default(''),
  selectedSize: z.string().trim().max(80).optional().default(''),
  quantity: z.coerce.number().int().min(1).max(999).optional().default(1),
  pageUrl: z.string().trim().max(500).optional().default(''),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  name: z.string().trim().max(100).optional().default(''),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().max(30).optional().default(''),
  subject: z.string().trim().max(160).optional().default('General Inquiry'),
  message: z.string().trim().min(5, 'Message is required').max(2000),
});
