import { NextFunction, Request, Response } from 'express';
import { Banner } from '../models/Banner';
import { ApiError } from '../utils/ApiError';

export async function listPublicBanners(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, unknown> = { isActive: true };
    if (req.query.type === 'hero' || req.query.type === 'promotional') {
      filter.type = req.query.type;
    }
    const banners = await Banner.find(filter).sort({ displayOrder: 1, createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
}

export async function listAdminBanners(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const banners = await Banner.find().sort({ type: 1, displayOrder: 1, createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
}

export async function createBannerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const created = await Banner.create(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateBannerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await Banner.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).lean();
    if (!updated) throw new ApiError(404, 'Banner not found.');
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteBannerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await Banner.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, 'Banner not found.');
    res.status(200).json({ success: true, message: 'Banner deleted.' });
  } catch (err) {
    next(err);
  }
}
