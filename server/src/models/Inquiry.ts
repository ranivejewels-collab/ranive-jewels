import mongoose, { Document, Schema } from 'mongoose';

export interface IInquiry extends Document {
  type: 'newsletter' | 'contact';
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    type: {
      type: String,
      enum: ['newsletter', 'contact'],
      required: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    subject: {
      type: String,
      trim: true,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

inquirySchema.index({ type: 1, createdAt: -1 });
inquirySchema.index({ email: 1, type: 1 });

export const Inquiry = mongoose.model<IInquiry>('Inquiry', inquirySchema);
