import mongoose, { Document, Schema, Types } from 'mongoose';

export type WhatsAppClickType = 'product' | 'wishlist' | 'floating' | 'contact';

export interface IWhatsAppClick extends Document {
  type: WhatsAppClickType;
  product: Types.ObjectId | null;
  productName: string;
  productSku: string;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
  pageUrl: string;
  userAgent: string;
  createdAt: Date;
}

const whatsAppClickSchema = new Schema<IWhatsAppClick>(
  {
    type: {
      type: String,
      enum: ['product', 'wishlist', 'floating', 'contact'],
      required: true,
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      default: null,
    },
    productName: {
      type: String,
      default: '',
    },
    productSku: {
      type: String,
      default: '',
    },
    selectedColor: {
      type: String,
      default: '',
    },
    selectedSize: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      default: 1,
    },
    pageUrl: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

whatsAppClickSchema.index({ createdAt: -1 });
whatsAppClickSchema.index({ type: 1, createdAt: -1 });
whatsAppClickSchema.index({ product: 1 });

export const WhatsAppClick = mongoose.model<IWhatsAppClick>(
  'WhatsAppClick',
  whatsAppClickSchema
);
