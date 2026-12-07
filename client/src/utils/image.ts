/**
 * Optimizes Cloudinary image URLs cleanly with f_auto, q_auto, and optional width
 * while leaving non-Cloudinary URLs untouched.
 */
export function optimizeImageUrl(url: string, width?: number): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }

  const transforms = ['f_auto', 'q_auto'];
  if (width) transforms.push(`w_${width}`, 'c_limit');
  const transformStr = transforms.join(',');

  // Avoid double-injecting if already transformed
  if (url.includes('/upload/f_auto')) {
    return url;
  }

  return url.replace('/upload/', `/upload/${transformStr}/`);
}
