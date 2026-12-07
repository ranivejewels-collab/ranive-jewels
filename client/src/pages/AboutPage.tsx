import { Link } from 'react-router-dom';
import { SEOHead } from '../components/common/SEOHead';

export function AboutPage() {
  return (
    <>
      <SEOHead
        title="About Us"
        description="Discover the philosophy, craftsmanship, and bespoke concierge experience behind RANIVE."
      />

      <section className="border-b border-ranive-border bg-ranive-cream/50 py-14 sm:py-20">
        <div className="ranive-container text-center">
          <p className="section-eyebrow">Our Story</p>
          <h1 className="mx-auto mt-2 max-w-2xl font-serif text-4xl font-normal text-ranive-text sm:text-5xl">
            Quiet Luxury for Every Detail
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ranive-muted sm:text-base">
            RANIVE is a contemporary fashion and lifestyle house devoted to timeless jewellery, refined watches, structured handbags, and everyday accessories for men and women.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="ranive-container grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="border border-ranive-border bg-white p-8">
            <p className="section-eyebrow">01 • Curation</p>
            <h2 className="mt-2 font-serif text-2xl text-ranive-text">Thoughtful Selection</h2>
            <p className="mt-3 text-sm leading-relaxed text-ranive-muted">
              Every piece in the RANIVE catalogue is chosen for proportion, enduring finish, and effortless versatility across day and evening dressing.
            </p>
          </div>
          <div className="border border-ranive-border bg-white p-8">
            <p className="section-eyebrow">02 • Craft</p>
            <h2 className="mt-2 font-serif text-2xl text-ranive-text">Signature Palette</h2>
            <p className="mt-3 text-sm leading-relaxed text-ranive-muted">
              Inspired by warm earth tones, polished gold accents, and architectural silhouettes that transcend fleeting seasonal trends.
            </p>
          </div>
          <div className="border border-ranive-border bg-white p-8">
            <p className="section-eyebrow">03 • Concierge</p>
            <h2 className="mt-2 font-serif text-2xl text-ranive-text">Personal Service</h2>
            <p className="mt-3 text-sm leading-relaxed text-ranive-muted">
              Instead of automated checkouts, our team assists you one-on-one via WhatsApp to confirm availability, sizing, gifting notes, and dispatch.
            </p>
          </div>
        </div>

        <div className="mt-14 text-center">
          <Link to="/shop" className="btn-primary">
            Explore the Catalogue
          </Link>
        </div>
      </section>
    </>
  );
}
