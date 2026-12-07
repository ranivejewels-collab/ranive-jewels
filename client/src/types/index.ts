export interface CategoryRef {
  _id: string;
  name: string;
  slug: string;
}

export interface CategoryNode {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  parentCategory: string | CategoryRef | null;
  displayOrder: number;
  isActive: boolean;
  showInNav: boolean;
  showOnHome: boolean;
  subcategories?: CategoryNode[];
}

export interface ProductImage {
  _id?: string;
  url: string;
  publicId: string;
  alt: string;
  isMain: boolean;
  order: number;
}

export interface ColorVariant {
  name: string;
  hex: string;
}

export type StockStatus = 'in_stock' | 'out_of_stock' | 'low_stock';
export type ProductStatus = 'active' | 'draft';

export interface Product {
  _id: string;
  name: string;
  sku: string;
  slug: string;
  mainCategory: CategoryRef | string;
  subCategory: CategoryRef | string | null;
  shortDescription: string;
  fullDescription: string;
  regularPrice: number;
  sellingPrice: number;
  discountPercentage: number;
  images: ProductImage[];
  colorVariants: ColorVariant[];
  sizeVariants: string[];
  stockQuantity: number;
  stockStatus: StockStatus;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  status: ProductStatus;
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  imagePublicId: string;
  products: Product[];
  displayOrder: number;
  isActive: boolean;
}

export interface Banner {
  _id: string;
  type: 'hero' | 'promotional';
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
}

export interface Review {
  _id: string;
  customerName: string;
  rating: number;
  reviewText: string;
  product: { _id: string; name: string; slug: string; sku?: string } | null;
  location: string;
  isApproved: boolean;
  createdAt: string;
}

export interface InstagramItem {
  imageUrl: string;
  imagePublicId: string;
  postUrl: string;
  caption: string;
}

export interface WebsiteSettings {
  _id?: string;
  websiteName: string;
  tagline: string;
  logoUrl: string;
  logoPublicId: string;
  faviconUrl: string;
  faviconPublicId: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  whatsappProductTemplate: string;
  whatsappWishlistTemplate: string;
  contactEmail: string;
  contactNumber: string;
  businessAddress: string;
  businessHours: string;
  instagramUrl: string;
  facebookUrl: string;
  pinterestUrl: string;
  instagramGallery: InstagramItem[];
  announcementBar: {
    enabled: boolean;
    text: string;
    link: string;
  };
  homepageConfig: {
    showHero: boolean;
    heroSlideDuration: number;
    showCategories: boolean;
    showNewArrivals: boolean;
    newArrivalsLimit: number;
    showBestSellers: boolean;
    bestSellersLimit: number;
    showCollections: boolean;
    showPromoBanner: boolean;
    showTrending: boolean;
    trendingLimit: number;
    showReviews: boolean;
    showInstagram: boolean;
    showNewsletter: boolean;
  };
  footerContent: {
    aboutText: string;
    copyrightText: string;
  };
  currency: {
    code: string;
    symbol: string;
  };
  seoDefaults: {
    title: string;
    description: string;
    ogImage: string;
  };
  trackingEnabled: boolean;
}

export interface MediaItem {
  _id: string;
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
  createdAt: string;
}

export interface WishlistItem {
  _id: string;
  name: string;
  sku: string;
  slug: string;
  regularPrice: number;
  sellingPrice: number;
  discountPercentage: number;
  imageUrl: string;
  categoryName: string;
  selectedColor?: string;
  selectedSize?: string;
}

export interface PaginatedProducts {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  availableColors: ColorVariant[];
}
