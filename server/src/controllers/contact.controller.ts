import { NextFunction, Request, Response } from 'express';
import { Inquiry } from '../models/Inquiry';

export async function subscribeNewsletterController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const email = req.body.email.toLowerCase();
    const existing = await Inquiry.findOne({ email, type: 'newsletter' });
    if (existing) {
      res.status(200).json({
        success: true,
        message: 'You are already subscribed to RANIVE updates.',
      });
      return;
    }

    await Inquiry.create({
      type: 'newsletter',
      email,
      name: req.body.name || '',
    });

    res.status(201).json({
      success: true,
      message: 'Welcome to the RANIVE world. Thank you for subscribing.',
    });
  } catch (err) {
    next(err);
  }
}

export async function submitContactInquiryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const inquiry = await Inquiry.create({
      type: 'contact',
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone || '',
      subject: req.body.subject || 'General Inquiry',
      message: req.body.message,
    });

    res.status(201).json({
      success: true,
      data: inquiry,
      message: 'Thank you for reaching out. Our concierge team will respond shortly.',
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminInquiriesController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await Inquiry.find().sort({ createdAt: -1 }).limit(100).lean();
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}
