import { NextFunction, Request, Response } from 'express';
import { getOrCreateSettings, updateSettings } from '../services/settings.service';

export async function getPublicSettings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settings = await getOrCreateSettings();
    res.status(200).json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminSettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const updated = await updateSettings(req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
