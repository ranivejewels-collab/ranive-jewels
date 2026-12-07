import { useStore } from '../../context/StoreContext';
import { optimizeImageUrl } from '../../utils/image';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'dark', className = '' }: BrandLogoProps) {
  const { settings } = useStore();
  const siteName = settings?.websiteName || 'RANIVE';

  if (settings?.logoUrl) {
    return (
      <img
        src={optimizeImageUrl(settings.logoUrl, 360)}
        alt={siteName}
        className={`h-8 w-auto max-w-[160px] object-contain sm:h-10 sm:max-w-[200px] ${
          variant === 'light' ? 'brightness-0 invert' : ''
        } ${className}`}
      />
    );
  }

  return (
    <span
      className={`font-serif text-2xl font-semibold tracking-[0.22em] sm:text-[28px] ${
        variant === 'light' ? 'text-white' : 'text-ranive-dark'
      } ${className}`}
    >
      {siteName}
    </span>
  );
}
