import { NextFunction, Request, Response } from 'express';
import { getDashboardAnalytics, recordWhatsAppClick } from '../services/analytics.service';
import { getOrCreateSettings } from '../services/settings.service';

export async function trackWhatsAppClickController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const settings = await getOrCreateSettings();
    if (!settings.trackingEnabled) {
      res.status(200).json({ success: true, tracked: false });
      return;
    }

    await recordWhatsAppClick({
      ...req.body,
      userAgent: req.get('user-agent') || '',
    });

    res.status(201).json({ success: true, tracked: true });
  } catch (err) {
    next(err);
  }
}

export async function getAdminAnalyticsController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await getDashboardAnalytics();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}
