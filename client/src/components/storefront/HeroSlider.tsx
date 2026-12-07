import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Banner } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

interface HeroSliderProps {
  banners: Banner[];
  defaultDuration?: number;
}

export function HeroSlider({ banners, defaultDuration = 5000 }: HeroSliderProps) {
  const [index, setIndex] = useState(0);

  const activeBanners = banners.filter((b) => b.isActive && b.type === 'hero');
  const current = activeBanners[index];
  const duration = current?.slideDuration || defaultDuration || 5000;

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeBanners.length);
    }, duration);
    return () => clearInterval(timer);
  }, [activeBanners.length, duration]);

  // If no hero banners configured in Admin yet, show a clean editorial brand hero
  if (activeBanners.length === 0) {
    return (
      <section className="border-b border-ranive-border bg-ranive-cream py-20 sm:py-28">
        <div className="ranive-container text-center">
          <p className="section-eyebrow">Curated Fashion &amp; Lifestyle</p>
          <h1 className="mx-auto mt-3 max-w-3xl font-serif text-4xl font-normal tracking-wide text-ranive-text sm:text-5xl lg:text-6xl">
            Timeless Accessories for Refined Everyday Poise
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ranive-muted sm:text-base">
            Explore fine jewellery, signature watches, structured handbags, and leather essentials curated for modern wardrobes.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/shop" className="btn-primary">
              Shop Collection
            </Link>
            <Link to="/new-arrivals" className="btn-outline">
              New Arrivals
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const prevSlide = () =>
    setIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % activeBanners.length);

  return (
    <section className="relative w-full overflow-hidden bg-ranive-dark">
      <div className="relative h-[460px] w-full sm:h-[540px] lg:h-[620px]">
        {activeBanners.map((banner, idx) => (
          <div
            key={banner._id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === index ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <picture>
              {banner.mobileImageUrl && (
                <source
                  media="(max-width: 767px)"
                  srcSet={optimizeImageUrl(banner.mobileImageUrl, 900)}
                />
              )}
              <img
                src={optimizeImageUrl(banner.imageUrl, 1600)}
                alt={banner.title}
                className="h-full w-full object-cover"
              />
            </picture>

            <div className="absolute inset-0 bg-black/35" />

            <div className="absolute inset-0 flex items-center">
              <div className="ranive-container">
                <div className="max-w-xl text-white">
                  {banner.subtitle && (
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-ranive-cream">
                      {banner.subtitle}
                    </p>
                  )}
                  <h1 className="mt-2.5 font-serif text-4xl font-normal leading-tight sm:text-5xl lg:text-6xl">
                    {banner.title}
                  </h1>
                  {banner.description && (
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-ranive-ivory/90 sm:text-base">
                      {banner.description}
                    </p>
                  )}
                  {banner.buttonLink && (
                    <div className="mt-7">
                      <Link
                        to={banner.buttonLink}
                        className="inline-flex items-center justify-center bg-ranive-primary px-7 py-3.5 text-xs font-medium uppercase tracking-luxury text-white transition-colors hover:bg-ranive-dark"
                      >
                        {banner.buttonText || 'Shop Now'}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {activeBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous banner"
              className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-ranive-text transition hover:bg-white sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next banner"
              className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-ranive-text transition hover:bg-white sm:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
              {activeBanners.map((b, idx) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === index ? 'w-7 bg-white' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
