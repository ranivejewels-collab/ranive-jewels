import { ExternalLink, Instagram } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { optimizeImageUrl } from '../../utils/image';

export function InstagramGallery() {
  const { settings } = useStore();
  const items = settings?.instagramGallery || [];

  if (items.length === 0) return null;

  return (
    <section className="bg-white py-16 lg:py-20">
      <div className="ranive-container">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-eyebrow">Editorial Journal</p>
            <h2 className="section-heading mt-1.5">RANIVE on Instagram</h2>
          </div>
          {settings?.instagramUrl && (
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-luxury text-ranive-primary hover:text-ranive-dark"
            >
              <Instagram className="h-4 w-4" />
              Follow Us
            </a>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {items.slice(0, 6).map((item, idx) => {
            const href = item.postUrl || settings?.instagramUrl || '#';
            return (
              <a
                key={`${item.imageUrl}-${idx}`}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden bg-ranive-cream"
              >
                <img
                  src={optimizeImageUrl(item.imageUrl, 500)}
                  alt={item.caption || `RANIVE lookbook ${idx + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100">
                  <ExternalLink className="h-5 w-5 text-white" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
