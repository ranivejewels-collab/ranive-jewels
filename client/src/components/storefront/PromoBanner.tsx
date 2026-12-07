import { Link } from 'react-router-dom';
import { Banner } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

interface PromoBannerProps {
  banners: Banner[];
}

export function PromoBanner({ banners }: PromoBannerProps) {
  const active = banners.filter((b) => b.isActive && b.type === 'promotional');
  if (active.length === 0) return null;

  const banner = active[0];

  return (
    <section className="py-10 lg:py-14">
      <div className="ranive-container">
        <div className="relative overflow-hidden bg-ranive-dark text-white">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[280px] lg:col-span-7 lg:min-h-[380px]">
              <img
                src={optimizeImageUrl(banner.imageUrl, 1200)}
                alt={banner.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-5">
              {banner.subtitle && (
                <p className="text-[11px] font-medium uppercase tracking-luxury text-ranive-cream">
                  {banner.subtitle}
                </p>
              )}
              <h2 className="mt-2 font-serif text-3xl font-normal leading-tight sm:text-4xl">
                {banner.title}
              </h2>
              {banner.description && (
                <p className="mt-4 text-sm leading-relaxed text-ranive-cream/85">
                  {banner.description}
                </p>
              )}
              {banner.buttonLink && (
                <div className="mt-7">
                  <Link
                    to={banner.buttonLink}
                    className="inline-flex items-center justify-center border border-white px-7 py-3 text-xs font-medium uppercase tracking-luxury text-white transition-colors hover:bg-white hover:text-ranive-dark"
                  >
                    {banner.buttonText || 'Discover More'}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
