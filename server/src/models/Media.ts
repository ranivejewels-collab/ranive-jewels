import mongoose, { Document, Schema } from 'mongoose';

export interface IMedia extends Document {
  url: string;
  publicId: string;
  source: 'cloudinary' | 'url';
  fileName: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  altText: string;
  folder: string;
  createdAt: Date;
  updatedAt: Date;
}

const mediaSchema = new Schema<IMedia>(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    publicId: {
      type: String,
      default: '',
      trim: true,
    },
    source: {
      type: String,
      enum: ['cloudinary', 'url'],
      default: 'cloudinary',
    },
    fileName: {
      type: String,
      default: 'image',
      trim: true,
    },
    format: {
      type: String,
      default: '',
      trim: true,
    },
    width: {
      type: Number,
      default: 0,
    },
    height: {
      type: Number,
      default: 0,
    },
    bytes: {
      type: Number,
      default: 0,
    },
    altText: {
      type: String,
      default: '',
      trim: true,
    },
    folder: {
      type: String,
      default: 'ranive',
      trim: true,
    },
  },
  { timestamps: true }
);

mediaSchema.index({ fileName: 'text', altText: 'text' });
mediaSchema.index({ createdAt: -1 });
mediaSchema.index({ publicId: 1 });

export const Media = mongoose.model<IMedia>('Media', mediaSchema);
