import mongoose, { Document, Schema } from 'mongoose';

export type BannerType = 'hero' | 'promotional';

export interface IBanner extends Document {
  type: BannerType;
  title: string;
  subtitle: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  imageUrl: string;
  imagePublicId: string;
  mobileImageUrl: string;
  mobileImagePublicId: string;
  displayOrder: number;
  slideDuration: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bannerSchema = new Schema<IBanner>(
  {
    type: {
      type: String,
      enum: ['hero', 'promotional'],
      default: 'hero',
    },
    title: {
      type: String,
      required: [true, 'Banner title is required'],
      trim: true,
      maxlength: 160,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    buttonText: {
      type: String,
      trim: true,
      default: 'Shop Now',
    },
    buttonLink: {
      type: String,
      trim: true,
      default: '/shop',
    },
    imageUrl: {
      type: String,
      required: [true, 'Banner image URL is required'],
      trim: true,
    },
    imagePublicId: {
      type: String,
      trim: true,
      default: '',
    },
    mobileImageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    mobileImagePublicId: {
      type: String,
      trim: true,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    slideDuration: {
      type: Number,
      default: 5000,
      min: 1500,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

bannerSchema.index({ type: 1, isActive: 1, displayOrder: 1 });

export const Banner = mongoose.model<IBanner>('Banner', bannerSchema);
