import { z } from 'zod';

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(100),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(500).optional().default(''),
  imageUrl: z.string().trim().optional().default(''),
  imagePublicId: z.string().trim().optional().default(''),
  parentCategory: z.string().trim().nullable().optional().default(null),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
  showInNav: z.boolean().optional().default(true),
  showOnHome: z.boolean().optional().default(true),
});

export const reorderCategoriesSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      displayOrder: z.coerce.number().int().min(0),
    })
  ),
});
