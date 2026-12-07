import { Check, Star, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { adminApi } from '../../services/adminApi';
import { Review } from '../../types';

export function AdminReviewsPage() {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);

  const loadReviews = async () => {
    const res = await adminApi.getReviews(filter === 'all' ? undefined : filter);
    setReviews(res);
  };

  useEffect(() => {
    loadReviews();
  }, [filter]);

  const handleToggleApproval = async (rev: Review) => {
    await adminApi.toggleReviewApproval(rev._id, !rev.isApproved);
    showToast(rev.isApproved ? 'Review hidden' : 'Review approved for storefront', 'success');
    loadReviews();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await adminApi.deleteReview(deleteTarget._id);
    showToast('Review deleted', 'success');
    setDeleteTarget(null);
    loadReviews();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-eyebrow">Social Proof</p>
          <h1 className="font-serif text-3xl text-ranive-text">Customer Reviews</h1>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="input-luxury w-auto"
        >
          <option value="all">All Reviews</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
        </select>
      </div>

      {reviews.length === 0 ? (
        <div className="border border-ranive-border bg-white p-12 text-center text-sm text-ranive-muted">
          No customer reviews found. Only genuine customer submissions approved here appear publicly.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="flex flex-col justify-between gap-4 border border-ranive-border bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-ranive-text">{rev.customerName}</span>
                  <span className="inline-flex items-center gap-0.5 text-ranive-primary">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-ranive-primary" />
                    ))}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase ${
                      rev.isApproved
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {rev.isApproved ? 'Approved' : 'Pending'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-ranive-muted">{rev.reviewText}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleApproval(rev)}
                  className={`inline-flex items-center gap-1 border px-3 py-1.5 text-xs ${
                    rev.isApproved
                      ? 'border-amber-300 text-amber-800 hover:bg-amber-50'
                      : 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {rev.isApproved ? (
                    <>
                      <X className="h-3.5 w-3.5" /> Unapprove
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" /> Approve
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rev)}
                  className="p-2 text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review"
        message={`Delete review by "${deleteTarget?.customerName}"?`}
        confirmText="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
