import { Banner } from '../models/Banner';
import { Category } from '../models/Category';
import { Collection } from '../models/Collection';
import { Media } from '../models/Media';
import { Product } from '../models/Product';
import { WebsiteSettings } from '../models/WebsiteSettings';
import { ApiError } from '../utils/ApiError';
import { deleteFromCloudinary, uploadBufferToCloudinary } from './cloudinary.service';

export async function listMedia(search?: string, page = 1, limit = 30) {
  const filter: Record<string, unknown> = {};
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ fileName: regex }, { altText: regex }, { url: regex }];
  }

  const skip = (Math.max(1, page) - 1) * limit;
  const [items, total] = await Promise.all([
    Media.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Media.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function uploadMediaFile(
  file: Express.Multer.File,
  folder = 'ranive/products',
  altText = ''
) {
  const uploaded = await uploadBufferToCloudinary(file.buffer, folder, file.originalname);
  return Media.create({
    url: uploaded.url,
    publicId: uploaded.publicId,
    source: 'cloudinary',
    fileName: file.originalname,
    format: uploaded.format,
    width: uploaded.width,
    height: uploaded.height,
    bytes: uploaded.bytes,
    altText: altText || file.originalname,
    folder,
  });
}

export async function addMediaByUrl(data: {
  url: string;
  fileName?: string;
  altText?: string;
  folder?: string;
}) {
  return Media.create({
    url: data.url,
    publicId: '',
    source: 'url',
    fileName: data.fileName || 'external-image',
    altText: data.altText || '',
    folder: data.folder || 'ranive/external',
  });
}

export async function checkMediaReferences(url: string, publicId?: string): Promise<string[]> {
  const usedIn: string[] = [];

  const urlOrPidQuery = publicId
    ? { $or: [{ 'images.url': url }, { 'images.publicId': publicId }] }
    : { 'images.url': url };

  const [
    productCount,
    categoryCount,
    collectionCount,
    bannerCount,
    settingsUsingLogoOrGallery,
  ] = await Promise.all([
    Product.countDocuments(urlOrPidQuery),
    Category.countDocuments(
      publicId
        ? { $or: [{ imageUrl: url }, { imagePublicId: publicId }] }
        : { imageUrl: url }
    ),
    Collection.countDocuments(
      publicId
        ? { $or: [{ imageUrl: url }, { imagePublicId: publicId }] }
        : { imageUrl: url }
    ),
    Banner.countDocuments(
      publicId
        ? {
            $or: [
              { imageUrl: url },
              { imagePublicId: publicId },
              { mobileImageUrl: url },
              { mobileImagePublicId: publicId },
            ],
          }
        : { $or: [{ imageUrl: url }, { mobileImageUrl: url }] }
    ),
    WebsiteSettings.countDocuments({
      $or: [
        { logoUrl: url },
        { faviconUrl: url },
        { 'seoDefaults.ogImage': url },
        { 'instagramGallery.imageUrl': url },
      ],
    }),
  ]);

  if (productCount > 0) usedIn.push(`${productCount} product(s)`);
  if (categoryCount > 0) usedIn.push(`${categoryCount} category(ies)`);
  if (collectionCount > 0) usedIn.push(`${collectionCount} collection(s)`);
  if (bannerCount > 0) usedIn.push(`${bannerCount} banner(s)`);
  if (settingsUsingLogoOrGallery > 0) usedIn.push('website settings / gallery');

  return usedIn;
}

export async function deleteMediaById(id: string, force = false) {
  const media = await Media.findById(id);
  if (!media) {
    throw new ApiError(404, 'Media item not found.');
  }

  const usedIn = await checkMediaReferences(media.url, media.publicId);
  if (usedIn.length > 0 && !force) {
    throw new ApiError(
      409,
      `Cannot delete this image because it is still referenced by ${usedIn.join(', ')}. Remove those references first.`
    );
  }

  if (media.source === 'cloudinary' && media.publicId) {
    // Double-check no other Media record shares the same publicId
    const otherRefs = await Media.countDocuments({
      _id: { $ne: media._id },
      publicId: media.publicId,
    });
    if (otherRefs === 0 && usedIn.length === 0) {
      await deleteFromCloudinary(media.publicId);
    }
  }

  await media.deleteOne();
}
