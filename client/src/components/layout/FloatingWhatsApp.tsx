import { MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { publicApi } from '../../services/publicApi';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export function FloatingWhatsApp() {
  const { settings } = useStore();

  const waUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '',
    settings?.whatsappDefaultMessage || 'Hello RANIVE, I would like to inquire about your products.'
  );

  if (!waUrl) return null;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        publicApi.trackWhatsAppClick({
          type: 'floating',
          pageUrl: window.location.href,
        })
      }
      aria-label="Chat with RANIVE on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-full bg-ranive-primary px-4 py-3 text-xs font-medium uppercase tracking-wider text-white shadow-md transition-transform duration-200 hover:-translate-y-0.5 hover:bg-ranive-dark"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Concierge</span>
    </a>
  );
}
