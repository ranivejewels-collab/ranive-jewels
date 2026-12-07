import { NextFunction, Request, Response } from 'express';
import { Review } from '../models/Review';
import { ApiError } from '../utils/ApiError';

export async function listPublicReviews(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, unknown> = { isApproved: true };
    if (req.query.productId) {
      filter.product = req.query.productId;
    }
    const reviews = await Review.find(filter)
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    res.status(200).json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
}

export async function submitPublicReview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const review = await Review.create({
      customerName: req.body.customerName,
      rating: req.body.rating,
      reviewText: req.body.reviewText,
      product: req.body.product || null,
      location: req.body.location || '',
      isApproved: false, // Always requires admin approval
    });
    res.status(201).json({
      success: true,
      data: review,
      message: 'Thank you for your review. It will appear once approved by RANIVE.',
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminReviews(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.status === 'approved') filter.isApproved = true;
    if (req.query.status === 'pending') filter.isApproved = false;

    const reviews = await Review.find(filter)
      .populate('product', 'name slug sku')
      .sort({ createdAt: -1 })
      .lean();
    res.status(200).json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
}

export async function createAdminReview(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const review = await Review.create({
      ...req.body,
      product: req.body.product || null,
      isApproved: req.body.isApproved ?? true,
    });
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
}

export async function toggleReviewApproval(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) throw new ApiError(404, 'Review not found.');
    review.isApproved =
      typeof req.body.isApproved === 'boolean' ? req.body.isApproved : !review.isApproved;
    await review.save();
    res.status(200).json({ success: true, data: review });
  } catch (err) {
    next(err);
  }
}

export async function deleteReviewController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) throw new ApiError(404, 'Review not found.');
    res.status(200).json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
}
