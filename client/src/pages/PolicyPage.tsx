import { SEOHead } from '../components/common/SEOHead';
import { useStore } from '../context/StoreContext';

export type PolicyKind = 'privacy' | 'terms' | 'shipping' | 'returns';

const POLICY_CONTENT: Record<
  PolicyKind,
  { title: string; eyebrow: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'RANIVE does not require customer account registration to browse the catalogue or save a wishlist. Wishlist preferences are stored locally in your browser. When you submit a contact inquiry, newsletter request, or review, we store only the information you voluntarily provide.',
      },
      {
        heading: 'WhatsApp Inquiries',
        body: 'Choosing to inquire about a product via WhatsApp opens your WhatsApp application or WhatsApp Web with a pre-filled product message. Conversations take place directly between you and RANIVE under WhatsApp privacy terms.',
      },
      {
        heading: 'Data Care',
        body: 'We do not sell or rent customer contact details to third parties. Contact us anytime to request deletion of your submitted inquiry details.',
      },
    ],
  },
  terms: {
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Catalogue & Inquiry Model',
        body: 'RANIVE operates as a curated product catalogue with personal WhatsApp concierge ordering. Initiating a WhatsApp inquiry does not constitute a confirmed order or payment commitment until availability and final details are confirmed by our concierge team.',
      },
      {
        heading: 'Pricing & Availability',
        body: 'All prices displayed are in Indian Rupees (INR) unless specified otherwise and are subject to availability confirmation at the time of inquiry.',
      },
      {
        heading: 'Intellectual Property',
        body: 'All RANIVE branding, photography, descriptions, and visual layouts belong to RANIVE and may not be reproduced without written consent.',
      },
    ],
  },
  shipping: {
    eyebrow: 'Client Care',
    title: 'Shipping Policy',
    sections: [
      {
        heading: 'Order Confirmation & Dispatch',
        body: 'Once your product selection and delivery details are confirmed with our team on WhatsApp, pieces are carefully inspected, packaged, and dispatched via trusted courier partners.',
      },
      {
        heading: 'Estimated Timelines',
        body: 'Standard domestic delivery timelines, tracking details, and applicable shipping charges are shared directly during your WhatsApp order confirmation.',
      },
      {
        heading: 'Packaging Care',
        body: 'Every jewellery piece, watch, handbag, and accessory is cushioned in protective RANIVE packaging to arrive safely.',
      },
    ],
  },
  returns: {
    eyebrow: 'Client Care',
    title: 'Return & Exchange Policy',
    sections: [
      {
        heading: 'Eligibility',
        body: 'If an item arrives damaged or incorrect, please notify our concierge team on WhatsApp within 48 hours of delivery with clear unboxing photos or video so we can arrange assistance promptly.',
      },
      {
        heading: 'Condition of Returned Items',
        body: 'Items approved for exchange or return must remain unused, unworn, and accompanied by original tags and packaging.',
      },
    ],
  },
};

export function PolicyPage({ kind }: { kind: PolicyKind }) {
  const { settings } = useStore();
  const data = POLICY_CONTENT[kind];

  return (
    <>
      <SEOHead title={data.title} description={`${data.title} for ${settings?.websiteName || 'RANIVE'}.`} />

      <section className="border-b border-ranive-border bg-ranive-cream/50 py-12 sm:py-16">
        <div className="ranive-container">
          <p className="section-eyebrow">{data.eyebrow}</p>
          <h1 className="mt-1.5 font-serif text-4xl font-normal text-ranive-text sm:text-5xl">
            {data.title}
          </h1>
        </div>
      </section>

      <section className="py-14 lg:py-18">
        <div className="ranive-container max-w-3xl space-y-8">
          {data.sections.map((sec) => (
            <div key={sec.heading} className="border-b border-ranive-border pb-6">
              <h2 className="font-serif text-2xl text-ranive-text">{sec.heading}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ranive-muted">{sec.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
