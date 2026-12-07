import { Star } from 'lucide-react';
import React, { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { publicApi } from '../../services/publicApi';
import { Review } from '../../types';

interface ReviewsSectionProps {
  reviews: Review[];
}

export function ReviewsSection({ reviews }: ReviewsSectionProps) {
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || reviewText.trim().length < 5) {
      showToast('Please enter your name and a brief review.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await publicApi.submitReview({
        customerName: customerName.trim(),
        location: location.trim(),
        rating,
        reviewText: reviewText.trim(),
      });
      showToast('Thank you! Your review has been submitted for approval.', 'success');
      setCustomerName('');
      setLocation('');
      setRating(5);
      setReviewText('');
      setFormOpen(false);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to submit review right now.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Hide gracefully if no approved reviews and user hasn't opened review form,
  // or render approved reviews + option to submit a genuine review
  if (reviews.length === 0 && !formOpen) {
    return null;
  }

  return (
    <section className="bg-ranive-cream/60 py-16 lg:py-20">
      <div className="ranive-container">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-eyebrow">Client Impressions</p>
            <h2 className="section-heading mt-1.5">Customer Reviews</h2>
          </div>
          <button
            type="button"
            onClick={() => setFormOpen((p) => !p)}
            className="btn-outline"
          >
            {formOpen ? 'Close Form' : 'Write a Review'}
          </button>
        </div>

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 border border-ranive-border bg-white p-6 sm:p-8"
          >
            <h3 className="font-serif text-xl text-ranive-text">Share Your RANIVE Experience</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name *"
                className="input-luxury"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City (Optional)"
                className="input-luxury"
              />
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="input-luxury"
                aria-label="Rating"
              >
                <option value={5}>5 Stars — Exceptional</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Good</option>
                <option value={2}>2 Stars — Fair</option>
                <option value={1}>1 Star — Needs Improvement</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write your thoughts about the craftsmanship, finish, or service..."
              className="input-luxury mt-4"
            />
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}

        {reviews.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((rev) => (
              <article
                key={rev._id}
                className="flex flex-col justify-between border border-ranive-border bg-white p-6"
              >
                <div>
                  <div className="flex items-center gap-1 text-ranive-primary">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? 'fill-ranive-primary' : 'text-ranive-border'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-ranive-text">
                    “{rev.reviewText}”
                  </p>
                </div>
                <div className="mt-5 border-t border-ranive-border/60 pt-4 text-xs">
                  <p className="font-semibold text-ranive-text">{rev.customerName}</p>
                  <p className="text-ranive-muted">
                    {[rev.location, rev.product?.name].filter(Boolean).join(' • ') ||
                      'Verified Client'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
