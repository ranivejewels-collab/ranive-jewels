import { NextFunction, Request, Response } from 'express';
import { Collection } from '../models/Collection';
import { ApiError } from '../utils/ApiError';
import { slugify } from '../utils/slugify';

async function uniqueCollectionSlug(base: string, excludeId?: string) {
  const clean = slugify(base) || 'collection';
  let candidate = clean;
  let i = 1;
  while (true) {
    const q: Record<string, unknown> = { slug: candidate };
    if (excludeId) q._id = { $ne: excludeId };
    if (!(await Collection.exists(q))) return candidate;
    candidate = `${clean}-${i++}`;
  }
}

export async function listPublicCollections(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const collections = await Collection.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate({
        path: 'products',
        match: { status: 'active' },
        populate: [
          { path: 'mainCategory', select: 'name slug' },
          { path: 'subCategory', select: 'name slug' },
        ],
      })
      .lean();
    res.status(200).json({ success: true, data: collections });
  } catch (err) {
    next(err);
  }
}

export async function listAdminCollections(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const collections = await Collection.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .populate('products', 'name sku slug sellingPrice regularPrice images status')
      .lean();
    res.status(200).json({ success: true, data: collections });
  } catch (err) {
    next(err);
  }
}

export async function createCollectionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const slug = await uniqueCollectionSlug(req.body.slug || req.body.name);
    const created = await Collection.create({ ...req.body, slug });
    const populated = await Collection.findById(created._id)
      .populate('products', 'name sku slug sellingPrice regularPrice images status')
      .lean();
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
}

export async function updateCollectionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const col = await Collection.findById(req.params.id);
    if (!col) throw new ApiError(404, 'Collection not found.');

    const updates = { ...req.body };
    if (updates.slug || (updates.name && updates.name !== col.name)) {
      updates.slug = await uniqueCollectionSlug(updates.slug || updates.name, String(req.params.id));
    }

    const updated = await Collection.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('products', 'name sku slug sellingPrice regularPrice images status')
      .lean();

    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteCollectionController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await Collection.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, 'Collection not found.');
    res.status(200).json({ success: true, message: 'Collection deleted.' });
  } catch (err) {
    next(err);
  }
}
