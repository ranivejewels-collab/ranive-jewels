import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import React, { useState } from 'react';
import { ProductImage } from '../../types';
import { optimizeImageUrl } from '../../utils/image';

interface ImageGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ImageGallery({ images, productName }: ImageGalleryProps) {
  const sorted = [...images].sort((a, b) => {
    if (a.isMain && !b.isMain) return -1;
    if (!a.isMain && b.isMain) return 1;
    return (a.order || 0) - (b.order || 0);
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  if (sorted.length === 0) {
    return (
      <div className="flex aspect-[3/4] w-full items-center justify-center bg-ranive-cream">
        <span className="font-serif text-2xl tracking-widest text-ranive-muted">RANIVE</span>
      </div>
    );
  }

  const current = sorted[Math.min(activeIndex, sorted.length - 1)];

  const handlePrev = () =>
    setActiveIndex((prev) => (prev - 1 + sorted.length) % sorted.length);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % sorted.length);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x, y });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || sorted.length <= 1) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    setTouchStartX(null);
  };

  return (
    <div className="space-y-3">
      {/* Main Display */}
      <div
        className="relative aspect-[3/4] w-full overflow-hidden bg-ranive-cream cursor-zoom-in"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          src={optimizeImageUrl(current.url, 1200)}
          alt={current.alt || productName}
          style={
            zoomed
              ? {
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transform: 'scale(1.65)',
                }
              : undefined
          }
          className="h-full w-full object-cover transition-transform duration-200 ease-out"
        />

        <div className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1 bg-white/85 px-2.5 py-1 text-[10px] uppercase tracking-wider text-ranive-text md:flex">
          <ZoomIn className="h-3.5 w-3.5" />
          Hover to zoom
        </div>

        {sorted.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ranive-text transition hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ranive-text transition hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {sorted.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-6">
          {sorted.map((img, idx) => (
            <button
              key={img._id || `${img.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`aspect-square overflow-hidden border transition ${
                idx === activeIndex
                  ? 'border-ranive-primary ring-1 ring-ranive-primary'
                  : 'border-ranive-border opacity-75 hover:opacity-100'
              }`}
            >
              <img
                src={optimizeImageUrl(img.url, 240)}
                alt={img.alt || `${productName} ${idx + 1}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
