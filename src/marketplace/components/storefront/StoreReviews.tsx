import React, { useEffect, useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import { toReview } from '../../api/accountMappers';
import { marketplaceApi } from '../../api/client';
import type { Review, Vendor } from '../../types';
import { StatePanel } from '../common/StatePanel';
import { RatingBadge } from './RatingBadge';

export const StoreReviews: React.FC<{ vendor: Vendor }> = ({ vendor }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    marketplaceApi
      .vendorReviews(vendor.slug, controller.signal)
      .then((result) => {
        setReviews(result.reviews.map(toReview));
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : 'Could not load reviews.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [vendor.slug, version]);

  return (
    <section aria-label="Customer reviews" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display font-bold text-base text-[var(--chop-text)]">Reviews</h3>
        <RatingBadge rating={vendor.rating} count={vendor.reviewsCount} className="text-[var(--chop-text)]" />
      </div>
      {loading ? (
        <StatePanel loading title="Loading reviews…" compact />
      ) : error ? (
        <StatePanel tone="error" icon={MessageSquare} title="Reviews unavailable" text={error} action={{ label: 'Try again', onClick: () => setVersion((v) => v + 1) }} compact />
      ) : reviews.length === 0 ? (
        <StatePanel icon={Star} title="No reviews yet" text="Order from this kitchen and be the first to rate it from your account." compact />
      ) : (
        <ul className="space-y-2">
          {reviews.map((review) => (
            <li key={review.id} className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--chop-text)]">{review.authorName}</span>
                <span className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star key={value} className={`w-3 h-3 ${value <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-[var(--chop-border)]'}`} />
                  ))}
                </span>
              </div>
              {review.comment && <p className="text-[var(--chop-text-body)]">{review.comment}</p>}
              {review.vendorReply && (
                <p className="text-[11px] text-[var(--chop-muted)] border-l-2 border-[#C45B3A] pl-2">
                  <span className="font-semibold">{review.vendorName}:</span> {review.vendorReply}
                </p>
              )}
              <p className="text-[10px] text-[var(--chop-muted)]">{new Date(review.createdAt).toLocaleDateString('en-NG')}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
