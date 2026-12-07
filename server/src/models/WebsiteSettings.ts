import mongoose, { Document, Schema } from 'mongoose';

export interface IInstagramItem {
  imageUrl: string;
  imagePublicId: string;
  postUrl: string;
  caption: string;
}

export interface IWebsiteSettings extends Document {
  singletonKey: string;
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
  instagramGallery: IInstagramItem[];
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
  createdAt: Date;
  updatedAt: Date;
}

const websiteSettingsSchema = new Schema<IWebsiteSettings>(
  {
    singletonKey: {
      type: String,
      default: 'ranive_global_settings',
      unique: true,
    },
    websiteName: {
      type: String,
      default: 'RANIVE',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Curated Fashion & Lifestyle Accessories',
      trim: true,
    },
    logoUrl: {
      type: String,
      default: '',
      trim: true,
    },
    logoPublicId: {
      type: String,
      default: '',
      trim: true,
    },
    faviconUrl: {
      type: String,
      default: '',
      trim: true,
    },
    faviconPublicId: {
      type: String,
      default: '',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '',
      trim: true,
    },
    whatsappDefaultMessage: {
      type: String,
      default: 'Hello RANIVE, I would like to inquire about your collection.',
      trim: true,
    },
    whatsappProductTemplate: {
      type: String,
      default:
        'Hello RANIVE,\n\nI am interested in purchasing the following product.\n\nProduct: {productName}\nProduct ID: {productSKU}\nPrice: {sellingPrice}\nColour: {selectedColour}\nSize: {selectedSize}\nQuantity: {quantity}\nProduct Link: {productURL}\n\nPlease share more details about availability and ordering.',
    },
    whatsappWishlistTemplate: {
      type: String,
      default:
        'Hello RANIVE,\n\nI am interested in the following items from my wishlist:\n\n{itemsList}\n\nPlease share availability and ordering details.',
    },
    contactEmail: {
      type: String,
      default: '',
      trim: true,
    },
    contactNumber: {
      type: String,
      default: '',
      trim: true,
    },
    businessAddress: {
      type: String,
      default: '',
      trim: true,
    },
    businessHours: {
      type: String,
      default: 'Monday – Saturday, 10:00 AM – 7:00 PM IST',
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: '',
      trim: true,
    },
    facebookUrl: {
      type: String,
      default: '',
      trim: true,
    },
    pinterestUrl: {
      type: String,
      default: '',
      trim: true,
    },
    instagramGallery: {
      type: [
        {
          imageUrl: { type: String, required: true },
          imagePublicId: { type: String, default: '' },
          postUrl: { type: String, default: '' },
          caption: { type: String, default: '' },
        },
      ],
      default: [],
    },
    announcementBar: {
      enabled: { type: Boolean, default: true },
      text: {
        type: String,
        default: 'Complimentary Personalised Styling & Direct WhatsApp Concierge',
      },
      link: { type: String, default: '/shop' },
    },
    homepageConfig: {
      showHero: { type: Boolean, default: true },
      heroSlideDuration: { type: Number, default: 5000 },
      showCategories: { type: Boolean, default: true },
      showNewArrivals: { type: Boolean, default: true },
      newArrivalsLimit: { type: Number, default: 8 },
      showBestSellers: { type: Boolean, default: true },
      bestSellersLimit: { type: Number, default: 8 },
      showCollections: { type: Boolean, default: true },
      showPromoBanner: { type: Boolean, default: true },
      showTrending: { type: Boolean, default: true },
      trendingLimit: { type: Number, default: 8 },
      showReviews: { type: Boolean, default: true },
      showInstagram: { type: Boolean, default: true },
      showNewsletter: { type: Boolean, default: true },
    },
    footerContent: {
      aboutText: {
        type: String,
        default:
          'RANIVE curates contemporary jewellery, timepieces, handbags, and lifestyle accessories crafted with timeless elegance for modern wardrobes.',
      },
      copyrightText: {
        type: String,
        default: '© {year} RANIVE. All rights reserved.',
      },
    },
    currency: {
      code: { type: String, default: 'INR' },
      symbol: { type: String, default: '₹' },
    },
    seoDefaults: {
      title: {
        type: String,
        default: 'RANIVE — Curated Fashion & Lifestyle Accessories',
      },
      description: {
        type: String,
        default:
          'Discover RANIVE jewellery, watches, bags, purses & wallets, and fashion accessories. Inquire and order directly via WhatsApp.',
      },
      ogImage: { type: String, default: '' },
    },
    trackingEnabled: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const WebsiteSettings = mongoose.model<IWebsiteSettings>(
  'WebsiteSettings',
  websiteSettingsSchema
);
