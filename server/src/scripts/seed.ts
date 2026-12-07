import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { configureCloudinary } from '../config/cloudinary';
import { connectDatabase } from '../config/db';
import { env, isCloudinaryConfigured } from '../config/env';
import { Admin } from '../models/Admin';
import { Category } from '../models/Category';
import { Media } from '../models/Media';
import { Product } from '../models/Product';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { uploadLocalFileToCloudinary } from '../services/cloudinary.service';
import { getOrCreateSettings } from '../services/settings.service';
import { slugify } from '../utils/slugify';

interface DefaultCategorySeed {
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  subcategories: string[];
}

const DEFAULT_CATEGORIES: DefaultCategorySeed[] = [
  {
    name: 'Jewellery',
    slug: 'jewellery',
    description: 'Fine contemporary necklaces, bracelets, earrings, rings, and heirloom accents.',
    displayOrder: 1,
    subcategories: [
      'Earrings',
      'Necklaces',
      'Rings',
      'Bracelets',
      'Bangles',
      'Pendants',
      'Mangalsutra',
    ],
  },
  {
    name: 'Watches',
    slug: 'watches',
    description: 'Precision timepieces curated for men, women, and effortless everyday dressing.',
    displayOrder: 2,
    subcategories: [
      "Men's Watches",
      "Women's Watches",
      'Couple Watches',
      'Analog Watches',
      'Digital Watches',
    ],
  },
  {
    name: 'Bags',
    slug: 'bags',
    description: 'Structured handbags, slings, totes, and travel silhouettes crafted for poise.',
    displayOrder: 3,
    subcategories: ['Handbags', 'Sling Bags', 'Tote Bags', 'Shoulder Bags', 'Travel Bags'],
  },
  {
    name: 'Purses & Wallets',
    slug: 'purses-wallets',
    description: 'Refined clutches, wallets, mini purses, and slim card holders.',
    displayOrder: 4,
    subcategories: ['Wallets', 'Clutches', 'Mini Purses', 'Card Holders'],
  },
  {
    name: 'Other Fashion Accessories',
    slug: 'fashion-accessories',
    description: 'Curated lifestyle essentials and seasonal statement accents.',
    displayOrder: 5,
    subcategories: [],
  },
];

interface DraftProductSeed {
  name: string;
  sku: string;
  mainCategorySlug: string;
  subCategoryName: string;
  assetMatchKeywords: string[];
}

const INITIAL_DRAFT_PRODUCTS: DraftProductSeed[] = [
  {
    name: 'Heart Necklace',
    sku: 'RNV-JEW-0001',
    mainCategorySlug: 'jewellery',
    subCategoryName: 'Necklaces',
    assetMatchKeywords: ['heart', 'necklace'],
  },
  {
    name: 'Gold Crystal Bracelet',
    sku: 'RNV-JEW-0002',
    mainCategorySlug: 'jewellery',
    subCategoryName: 'Bracelets',
    assetMatchKeywords: ['crystal', 'bracelet'],
  },
  {
    name: 'Black & Tan Handbag',
    sku: 'RNV-BAG-0001',
    mainCategorySlug: 'bags',
    subCategoryName: 'Handbags',
    assetMatchKeywords: ['handbag', 'bag', 'tan', 'black'],
  },
  {
    name: 'Gold Cuff Bracelet',
    sku: 'RNV-JEW-0003',
    mainCategorySlug: 'jewellery',
    subCategoryName: 'Bracelets',
    assetMatchKeywords: ['cuff'],
  },
  {
    name: 'Gold Flower Earrings',
    sku: 'RNV-JEW-0004',
    mainCategorySlug: 'jewellery',
    subCategoryName: 'Earrings',
    assetMatchKeywords: ['flower', 'earring'],
  },
];

async function maybeUploadSeedAssets(assetsDir: string) {
  if (!assetsDir || !fs.existsSync(assetsDir)) {
    return { logoUrl: '', logoPublicId: '', files: [] as { name: string; url: string; publicId: string }[] };
  }
  if (!isCloudinaryConfigured()) {
    console.warn('[RANIVE Seed] SEED_ASSETS_DIR provided, but Cloudinary credentials are missing. Skipping asset upload.');
    return { logoUrl: '', logoPublicId: '', files: [] as { name: string; url: string; publicId: string }[] };
  }

  configureCloudinary();
  const entries = fs.readdirSync(assetsDir);
  const imageFiles = entries.filter((f) => /\.(png|jpe?g|webp|avif|svg)$/i.test(f));

  let logoUrl = '';
  let logoPublicId = '';
  const uploadedFiles: { name: string; url: string; publicId: string }[] = [];

  for (const file of imageFiles) {
    const fullPath = path.join(assetsDir, file);
    const folder = file.toLowerCase().includes('logo') ? 'ranive/brand' : 'ranive/products';
    const result = await uploadLocalFileToCloudinary(fullPath, folder);

    await Media.create({
      url: result.url,
      publicId: result.publicId,
      source: 'cloudinary',
      fileName: file,
      format: result.format,
      width: result.width,
      height: result.height,
      bytes: result.bytes,
      altText: file.replace(/\.[^/.]+$/, ''),
      folder,
    });

    if (file.toLowerCase().includes('logo')) {
      logoUrl = result.url;
      logoPublicId = result.publicId;
    } else {
      uploadedFiles.push({ name: file.toLowerCase(), url: result.url, publicId: result.publicId });
    }
  }

  return { logoUrl, logoPublicId, files: uploadedFiles };
}

async function seed() {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI must be set in server/.env before running seed.');
  }
  if (!env.adminSeed.email || !env.adminSeed.password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env before running seed.');
  }

  await connectDatabase();

  // 1. Seed single Admin account
  const existingAdmin = await Admin.findOne({ email: env.adminSeed.email.toLowerCase() });
  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(env.adminSeed.password, salt);
    await Admin.create({
      name: env.adminSeed.name || 'RANIVE Admin',
      email: env.adminSeed.email.toLowerCase(),
      passwordHash,
      role: 'admin',
    });
    console.log(`[RANIVE Seed] Created Admin account: ${env.adminSeed.email}`);
  } else {
    console.log(`[RANIVE Seed] Admin account already exists: ${existingAdmin.email}`);
  }

  // 2. Seed Website Settings
  await getOrCreateSettings();

  // Optional asset ingestion from external directory outside project source
  const seedAssetsDir = process.env.SEED_ASSETS_DIR || '';
  const uploadedAssets = await maybeUploadSeedAssets(seedAssetsDir);
  if (uploadedAssets.logoUrl) {
    await WebsiteSettings.updateOne(
      { singletonKey: 'ranive_global_settings' },
      {
        $set: {
          logoUrl: uploadedAssets.logoUrl,
          logoPublicId: uploadedAssets.logoPublicId,
        },
      }
    );
    console.log('[RANIVE Seed] Updated WebsiteSettings with uploaded RANIVE logo.');
  }

  // 3. Seed Categories & Subcategories
  const categoryMap = new Map<string, mongoose.Types.ObjectId>();
  const subCategoryMap = new Map<string, mongoose.Types.ObjectId>();

  for (const catDef of DEFAULT_CATEGORIES) {
    let parent = await Category.findOne({ slug: catDef.slug });
    if (!parent) {
      parent = await Category.create({
        name: catDef.name,
        slug: catDef.slug,
        description: catDef.description,
        displayOrder: catDef.displayOrder,
        parentCategory: null,
        isActive: true,
        showInNav: catDef.slug !== 'fashion-accessories',
        showOnHome: true,
      });
      console.log(`[RANIVE Seed] Created Category: ${catDef.name}`);
    }
    categoryMap.set(catDef.slug, parent._id as mongoose.Types.ObjectId);

    for (let i = 0; i < catDef.subcategories.length; i++) {
      const subName = catDef.subcategories[i];
      const subSlug = slugify(subName);
      let sub = await Category.findOne({ slug: subSlug });
      if (!sub) {
        sub = await Category.create({
          name: subName,
          slug: subSlug,
          description: '',
          parentCategory: parent._id,
          displayOrder: i + 1,
          isActive: true,
          showInNav: true,
          showOnHome: false,
        });
      }
      subCategoryMap.set(`${catDef.slug}:${subName.toLowerCase()}`, sub._id as mongoose.Types.ObjectId);
    }
  }

  // 4. Seed Initial Draft Products (pending admin pricing, stock, and publishing)
  for (const item of INITIAL_DRAFT_PRODUCTS) {
    const exists = await Product.findOne({ sku: item.sku });
    if (exists) continue;

    const mainCategoryId = categoryMap.get(item.mainCategorySlug);
    const subCategoryId =
      subCategoryMap.get(`${item.mainCategorySlug}:${item.subCategoryName.toLowerCase()}`) || null;

    if (!mainCategoryId) continue;

    const matchedAsset = uploadedAssets.files.find((f) =>
      item.assetMatchKeywords.some((kw) => f.name.includes(kw))
    );

    await Product.create({
      name: item.name,
      sku: item.sku,
      slug: slugify(item.name),
      mainCategory: mainCategoryId,
      subCategory: subCategoryId,
      shortDescription: '',
      fullDescription: '',
      regularPrice: 0,
      sellingPrice: 0,
      stockQuantity: 0,
      stockStatus: 'out_of_stock',
      status: 'draft',
      images: matchedAsset
        ? [
            {
              url: matchedAsset.url,
              publicId: matchedAsset.publicId,
              alt: item.name,
              isMain: true,
              order: 0,
            },
          ]
        : [],
      seoTitle: `${item.name} | RANIVE`,
      seoDescription: '',
    });

    console.log(`[RANIVE Seed] Created draft product: ${item.name} (${item.sku})`);
  }

  console.log('[RANIVE Seed] Seed complete.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('[RANIVE Seed Error]', err);
  process.exit(1);
});
