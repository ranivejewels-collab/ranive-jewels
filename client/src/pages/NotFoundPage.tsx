import { Link } from 'react-router-dom';
import { SEOHead } from '../components/common/SEOHead';

export function NotFoundPage() {
  return (
    <>
      <SEOHead title="Page Not Found" />
      <section className="flex min-h-[65vh] items-center justify-center px-6 py-20 text-center">
        <div className="max-w-lg">
          <p className="section-eyebrow">404 Error</p>
          <h1 className="mt-2 font-serif text-5xl font-normal text-ranive-text sm:text-6xl">
            Page Not Found
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ranive-muted">
            The page you are looking for may have moved or is no longer available. Explore our current catalogue below.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/" className="btn-primary">
              Back to Home
            </Link>
            <Link to="/shop" className="btn-outline">
              Browse Catalogue
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
