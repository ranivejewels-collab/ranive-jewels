import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IProductImage {
  url: string;
  publicId: string;
  alt: string;
  isMain: boolean;
  order: number;
}

export interface IColorVariant {
  name: string;
  hex: string;
}

export type StockStatus = 'in_stock' | 'out_of_stock' | 'low_stock';
export type ProductStatus = 'active' | 'draft';

export interface IProduct extends Document {
  name: string;
  sku: string;
  slug: string;
  mainCategory: Types.ObjectId;
  subCategory: Types.ObjectId | null;
  shortDescription: string;
  fullDescription: string;
  regularPrice: number;
  sellingPrice: number;
  discountPercentage: number;
  images: IProductImage[];
  colorVariants: IColorVariant[];
  sizeVariants: string[];
  stockQuantity: number;
  stockStatus: StockStatus;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  status: ProductStatus;
  seoTitle: string;
  seoDescription: string;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, default: '', trim: true },
    alt: { type: String, default: '', trim: true },
    isMain: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const colorVariantSchema = new Schema<IColorVariant>(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, default: '#7E5736', trim: true },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 200,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    mainCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Main category is required'],
    },
    subCategory: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    shortDescription: {
      type: String,
      trim: true,
      default: '',
    },
    fullDescription: {
      type: String,
      trim: true,
      default: '',
    },
    regularPrice: {
      type: Number,
      required: true,
      min: [0, 'Regular price cannot be negative'],
      default: 0,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: [0, 'Selling price cannot be negative'],
      default: 0,
    },
    discountPercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    colorVariants: {
      type: [colorVariantSchema],
      default: [],
    },
    sizeVariants: {
      type: [String],
      default: [],
    },
    stockQuantity: {
      type: Number,
      min: [0, 'Stock quantity cannot be negative'],
      default: 0,
    },
    stockStatus: {
      type: String,
      enum: ['in_stock', 'out_of_stock', 'low_stock'],
      default: 'out_of_stock',
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'draft'],
      default: 'draft',
    },
    seoTitle: {
      type: String,
      trim: true,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

productSchema.pre('validate', function (next) {
  if (this.sellingPrice > this.regularPrice && this.regularPrice > 0) {
    this.invalidate('sellingPrice', 'Selling price cannot exceed regular price');
  }

  if (this.regularPrice > 0 && this.sellingPrice >= 0 && this.sellingPrice <= this.regularPrice) {
    this.discountPercentage = Math.round(
      ((this.regularPrice - this.sellingPrice) / this.regularPrice) * 100
    );
  } else {
    this.discountPercentage = 0;
  }

  if (this.stockQuantity <= 0) {
    this.stockStatus = 'out_of_stock';
  } else if (this.stockQuantity <= 5 && this.stockStatus !== 'out_of_stock') {
    this.stockStatus = 'low_stock';
  } else if (this.stockQuantity > 5) {
    this.stockStatus = 'in_stock';
  }

  // Ensure at most one main image, defaulting to first image if none marked
  if (this.images.length > 0 && !this.images.some((img) => img.isMain)) {
    this.images[0].isMain = true;
  }

  next();
});

productSchema.index({ name: 'text', shortDescription: 'text', sku: 'text' });
productSchema.index({ status: 1, mainCategory: 1, subCategory: 1 });
productSchema.index({ status: 1, isNewArrival: 1, createdAt: -1 });
productSchema.index({ status: 1, isBestSeller: 1 });
productSchema.index({ status: 1, sellingPrice: 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
