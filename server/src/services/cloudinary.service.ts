import { UploadApiResponse } from 'cloudinary';
import { cloudinary, configureCloudinary } from '../config/cloudinary';
import { isCloudinaryConfigured } from '../config/env';
import { ApiError } from '../utils/ApiError';

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  folder = 'ranive/products',
  originalName = 'image'
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary is not configured yet. Please add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to server/.env or add images via URL.'
    );
  }

  configureCloudinary();

  const sanitizedName = originalName
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 60);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: `${sanitizedName}-${Date.now()}`,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result?: UploadApiResponse) => {
        if (error || !result) {
          return reject(
            new ApiError(502, error?.message || 'Failed to upload image to Cloudinary.')
          );
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          format: result.format || '',
          width: result.width || 0,
          height: result.height || 0,
          bytes: result.bytes || 0,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function uploadLocalFileToCloudinary(
  filePath: string,
  folder = 'ranive/seed'
): Promise<CloudinaryUploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(503, 'Cloudinary credentials are not configured.');
  }
  configureCloudinary();

  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: 'image',
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    format: result.format || '',
    width: result.width || 0,
    height: result.height || 0,
    bytes: result.bytes || 0,
  };
}

export async function deleteFromCloudinary(publicId: string): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) {
    return;
  }
  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}
