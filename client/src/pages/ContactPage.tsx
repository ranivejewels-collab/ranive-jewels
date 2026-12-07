import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { SEOHead } from '../components/common/SEOHead';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { publicApi } from '../services/publicApi';
import { buildWhatsAppUrl } from '../utils/whatsapp';

export function ContactPage() {
  const { settings } = useStore();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const waUrl = buildWhatsAppUrl(
    settings?.whatsappNumber || '',
    settings?.whatsappDefaultMessage || 'Hello RANIVE, I have a question.'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await publicApi.submitContactInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        subject: subject.trim() || 'General Inquiry',
        message: message.trim(),
      });
      showToast('Thank you! Your message has been received.', 'success');
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to send inquiry right now.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact Us"
        description="Reach the RANIVE client concierge team by WhatsApp, email, or inquiry form."
      />

      <section className="border-b border-ranive-border bg-ranive-cream/50 py-12 sm:py-16">
        <div className="ranive-container">
          <p className="section-eyebrow">Client Concierge</p>
          <h1 className="mt-1.5 font-serif text-4xl font-normal text-ranive-text sm:text-5xl">
            Contact Us
          </h1>
          <p className="mt-3 max-w-xl text-sm text-ranive-muted">
            We are delighted to assist with product inquiries, bespoke gifting, and order coordination.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="ranive-container grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="border border-ranive-border bg-white p-7 space-y-5">
              <h2 className="font-serif text-2xl text-ranive-text">Direct Channels</h2>

              {settings?.contactEmail && (
                <div className="flex items-start gap-3 text-sm">
                  <Mail className="mt-0.5 h-4 w-4 text-ranive-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-ranive-muted">Email</p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="font-medium text-ranive-text hover:text-ranive-primary"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>
              )}

              {settings?.contactNumber && (
                <div className="flex items-start gap-3 text-sm">
                  <Phone className="mt-0.5 h-4 w-4 text-ranive-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-ranive-muted">Phone</p>
                    <p className="font-medium text-ranive-text">{settings.contactNumber}</p>
                  </div>
                </div>
              )}

              {settings?.businessAddress && (
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="mt-0.5 h-4 w-4 text-ranive-primary" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-ranive-muted">Address</p>
                    <p className="text-ranive-text">{settings.businessAddress}</p>
                  </div>
                </div>
              )}

              {settings?.businessHours && (
                <p className="border-t border-ranive-border pt-4 text-xs text-ranive-muted">
                  Concierge Hours: {settings.businessHours}
                </p>
              )}

              {waUrl && (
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
                  className="btn-primary w-full"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message Us on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="border border-ranive-border bg-white p-7 sm:p-9 space-y-4"
            >
              <h2 className="font-serif text-2xl text-ranive-text">Send an Inquiry</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name *"
                  className="input-luxury"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="input-luxury"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone / WhatsApp (Optional)"
                  className="input-luxury"
                />
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                  className="input-luxury"
                />
              </div>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How may we assist you?"
                className="input-luxury"
              />
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
