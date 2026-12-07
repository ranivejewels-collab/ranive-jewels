import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env';

export function configureCloudinary(): boolean {
  if (!isCloudinaryConfigured()) {
    console.warn(
      '[RANIVE Cloudinary] Credentials not configured. File uploads will remain unavailable until CLOUDINARY_* variables are set.'
    );
    return false;
  }

  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });

  return true;
}

export { cloudinary };
