import { Image as ImageIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MediaPickerModal } from '../../components/admin/MediaPickerModal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';

export function AdminSettingsPage() {
  const { settings, refreshStoreData } = useStore();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<'logo' | 'favicon' | null>(null);

  const [websiteName, setWebsiteName] = useState('RANIVE');
  const [tagline, setTagline] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [logoPublicId, setLogoPublicId] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [faviconPublicId, setFaviconPublicId] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappDefaultMessage, setWhatsappDefaultMessage] = useState('');
  const [whatsappProductTemplate, setWhatsappProductTemplate] = useState('');
  const [whatsappWishlistTemplate, setWhatsappWishlistTemplate] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [pinterestUrl, setPinterestUrl] = useState('');
  const [currencyCode, setCurrencyCode] = useState('INR');
  const [currencySymbol, setCurrencySymbol] = useState('₹');
  const [trackingEnabled, setTrackingEnabled] = useState(true);

  useEffect(() => {
    if (!settings) return;
    setWebsiteName(settings.websiteName || 'RANIVE');
    setTagline(settings.tagline || '');
    setLogoUrl(settings.logoUrl || '');
    setLogoPublicId(settings.logoPublicId || '');
    setFaviconUrl(settings.faviconUrl || '');
    setFaviconPublicId(settings.faviconPublicId || '');
    setWhatsappNumber(settings.whatsappNumber || '');
    setWhatsappDefaultMessage(settings.whatsappDefaultMessage || '');
    setWhatsappProductTemplate(settings.whatsappProductTemplate || '');
    setWhatsappWishlistTemplate(settings.whatsappWishlistTemplate || '');
    setContactEmail(settings.contactEmail || '');
    setContactNumber(settings.contactNumber || '');
    setBusinessAddress(settings.businessAddress || '');
    setBusinessHours(settings.businessHours || '');
    setInstagramUrl(settings.instagramUrl || '');
    setFacebookUrl(settings.facebookUrl || '');
    setPinterestUrl(settings.pinterestUrl || '');
    setCurrencyCode(settings.currency?.code || 'INR');
    setCurrencySymbol(settings.currency?.symbol || '₹');
    setTrackingEnabled(settings.trackingEnabled ?? true);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await adminApi.updateSettings({
        websiteName,
        tagline,
        logoUrl,
        logoPublicId,
        faviconUrl,
        faviconPublicId,
        whatsappNumber,
        whatsappDefaultMessage,
        whatsappProductTemplate,
        whatsappWishlistTemplate,
        contactEmail,
        contactNumber,
        businessAddress,
        businessHours,
        instagramUrl,
        facebookUrl,
        pinterestUrl,
        currency: { code: currencyCode, symbol: currencySymbol },
        trackingEnabled,
      });
      await refreshStoreData();
      showToast('Website settings saved', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <p className="section-eyebrow">Configuration</p>
          <h1 className="font-serif text-3xl text-ranive-text">Website Settings</h1>
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Brand Identity */}
      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <h2 className="font-serif text-xl">Brand &amp; Visual Assets</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Website Name
            </label>
            <input
              type="text"
              value={websiteName}
              onChange={(e) => setWebsiteName(e.target.value)}
              className="input-luxury"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="input-luxury"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Official Logo URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="Upload RANIVE logo via Cloudinary"
                className="input-luxury flex-1"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('logo')}
                className="btn-outline px-3"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              Favicon URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={faviconUrl}
                onChange={(e) => setFaviconUrl(e.target.value)}
                placeholder="Upload favicon"
                className="input-luxury flex-1"
              />
              <button
                type="button"
                onClick={() => setMediaTarget('favicon')}
                className="btn-outline px-3"
              >
                <ImageIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Shopping Configuration */}
      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <h2 className="font-serif text-xl">WhatsApp Concierge Integration</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs uppercase text-ranive-muted">
              WhatsApp Business Number (with country code, e.g. 919876543210)
            </label>
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="91XXXXXXXXXX"
              className="input-luxury"
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={trackingEnabled}
                onChange={(e) => setTrackingEnabled(e.target.checked)}
                className="h-4 w-4 accent-ranive-primary"
              />
              Track WhatsApp Inquiry Click Analytics
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Default Concierge Greeting
          </label>
          <input
            type="text"
            value={whatsappDefaultMessage}
            onChange={(e) => setWhatsappDefaultMessage(e.target.value)}
            className="input-luxury"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Product Inquiry Template (Placeholders: {'{productName}'}, {'{productSKU}'}, {'{sellingPrice}'}, {'{selectedColour}'}, {'{selectedSize}'}, {'{quantity}'}, {'{productURL}'})
          </label>
          <textarea
            rows={5}
            value={whatsappProductTemplate}
            onChange={(e) => setWhatsappProductTemplate(e.target.value)}
            className="input-luxury font-mono text-xs"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs uppercase text-ranive-muted">
            Wishlist Inquiry Template (Placeholder: {'{itemsList}'})
          </label>
          <textarea
            rows={4}
            value={whatsappWishlistTemplate}
            onChange={(e) => setWhatsappWishlistTemplate(e.target.value)}
            className="input-luxury font-mono text-xs"
          />
        </div>
      </div>

      {/* Contact & Social */}
      <div className="border border-ranive-border bg-white p-6 space-y-4">
        <h2 className="font-serif text-xl">Contact, Currency &amp; Socials</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Contact Email"
            className="input-luxury"
          />
          <input
            type="text"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="Contact Phone"
            className="input-luxury"
          />
          <input
            type="text"
            value={businessAddress}
            onChange={(e) => setBusinessAddress(e.target.value)}
            placeholder="Business Address"
            className="input-luxury"
          />
          <input
            type="text"
            value={businessHours}
            onChange={(e) => setBusinessHours(e.target.value)}
            placeholder="Business Hours"
            className="input-luxury"
          />
          <input
            type="url"
            value={instagramUrl}
            onChange={(e) => setInstagramUrl(e.target.value)}
            placeholder="Instagram URL"
            className="input-luxury"
          />
          <input
            type="url"
            value={facebookUrl}
            onChange={(e) => setFacebookUrl(e.target.value)}
            placeholder="Facebook URL"
            className="input-luxury"
          />
          <input
            type="url"
            value={pinterestUrl}
            onChange={(e) => setPinterestUrl(e.target.value)}
            placeholder="Pinterest URL"
            className="input-luxury"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={currencyCode}
              onChange={(e) => setCurrencyCode(e.target.value)}
              placeholder="Currency (INR)"
              className="input-luxury"
            />
            <input
              type="text"
              value={currencySymbol}
              onChange={(e) => setCurrencySymbol(e.target.value)}
              placeholder="Symbol (₹)"
              className="input-luxury"
            />
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={Boolean(mediaTarget)}
        folder="ranive/brand"
        onClose={() => setMediaTarget(null)}
        onSelect={([chosen]) => {
          if (!chosen) return;
          if (mediaTarget === 'logo') {
            setLogoUrl(chosen.url);
            setLogoPublicId(chosen.publicId);
          } else {
            setFaviconUrl(chosen.url);
            setFaviconPublicId(chosen.publicId);
          }
        }}
      />
    </form>
  );
}
