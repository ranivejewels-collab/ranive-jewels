import { MessageCircle } from 'lucide-react';
import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { publicApi } from '../../services/publicApi';
import { buildWhatsAppUrl } from '../../utils/whatsapp';

export function NewsletterSection() {
  const { settings } = useStore();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const waUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '',
    settings?.whatsappDefaultMessage || 'Hello RANIVE, I would like personal styling assistance.'
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setSubmitting(true);
      await publicApi.subscribeNewsletter(email.trim());
      showToast('Thank you for joining the RANIVE inner circle.', 'success');
      setEmail('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not complete subscription.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="border-t border-ranive-border bg-ranive-ivory py-16 lg:py-20">
      <div className="ranive-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="section-eyebrow">Stay Connected</p>
          <h2 className="section-heading mt-1.5">Private Previews &amp; Styling Notes</h2>
          <p className="mt-3 text-sm leading-relaxed text-ranive-muted">
            Receive quiet updates when new collections arrive, or connect directly with our personal shopping concierge on WhatsApp.
          </p>

          <form
            onSubmit={handleSubscribe}
            className="mt-7 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="input-luxury flex-1"
            />
            <button type="submit" disabled={submitting} className="btn-primary shrink-0">
              {submitting ? 'Joining...' : 'Subscribe'}
            </button>
          </form>

          {waUrl && (
            <div className="mt-6">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  publicApi.trackWhatsAppClick({
                    type: 'contact',
                    pageUrl: window.location.href,
                  })
                }
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-luxury text-ranive-primary hover:text-ranive-dark"
              >
                <MessageCircle className="h-4 w-4" />
                Speak with a RANIVE Stylist on WhatsApp
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
