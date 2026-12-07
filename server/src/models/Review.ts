import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReview extends Document {
  customerName: string;
  rating: number;
  reviewText: string;
  product: Types.ObjectId | null;
  location: string;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 100,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    reviewText: {
      type: String,
      required: [true, 'Review text is required'],
      trim: true,
      maxlength: 1200,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ isApproved: 1, createdAt: -1 });
reviewSchema.index({ product: 1, isApproved: 1 });

export const Review = mongoose.model<IReview>('Review', reviewSchema);
