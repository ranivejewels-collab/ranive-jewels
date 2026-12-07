import { z } from 'zod';

const productImageSchema = z.object({
  url: z.string().trim().url('Image URL must be valid'),
  publicId: z.string().trim().optional().default(''),
  alt: z.string().trim().optional().default(''),
  isMain: z.boolean().optional().default(false),
  order: z.coerce.number().int().min(0).optional().default(0),
});

const colorVariantSchema = z.object({
  name: z.string().trim().min(1, 'Colour name is required'),
  hex: z.string().trim().optional().default('#7E5736'),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(1, 'Product name is required').max(200),
    sku: z.string().trim().optional(),
    slug: z.string().trim().optional(),
    mainCategory: z
      .string()
      .trim()
      .min(1, 'Main category is required')
      .regex(/^[a-f\d]{24}$/i, 'Main category must be a valid category ID'),
    subCategory: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}$/i, 'Subcategory must be a valid category ID')
      .nullable()
      .optional()
      .default(null),
    shortDescription: z.string().trim().max(600).optional().default(''),
    fullDescription: z.string().trim().max(8000).optional().default(''),
    regularPrice: z.coerce.number().min(0, 'Regular price cannot be negative'),
    sellingPrice: z.coerce.number().min(0, 'Selling price cannot be negative'),
    images: z.array(productImageSchema).optional().default([]),
    colorVariants: z.array(colorVariantSchema).optional().default([]),
    sizeVariants: z.array(z.string().trim().min(1)).optional().default([]),
    stockQuantity: z.coerce.number().int().min(0, 'Stock quantity cannot be negative').default(0),
    stockStatus: z.enum(['in_stock', 'out_of_stock', 'low_stock']).optional(),
    isNewArrival: z.boolean().optional().default(false),
    isBestSeller: z.boolean().optional().default(false),
    isFeatured: z.boolean().optional().default(false),
    status: z.enum(['active', 'draft']).optional().default('draft'),
    seoTitle: z.string().trim().max(160).optional().default(''),
    seoDescription: z.string().trim().max(320).optional().default(''),
  })
  .refine(
    (data) => data.regularPrice === 0 || data.sellingPrice <= data.regularPrice,
    {
      message: 'Selling price cannot exceed regular price',
      path: ['sellingPrice'],
    }
  );

export const bulkStatusSchema = z.object({
  ids: z.array(z.string().min(1)).min(1, 'Select at least one product'),
  status: z.enum(['active', 'draft']),
});
