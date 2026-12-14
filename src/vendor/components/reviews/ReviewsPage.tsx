import { useEffect, useMemo, useState } from 'react';
import { MessageSquareText, RefreshCw, Star } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { Segmented } from '../../../components/ui/Segmented';
import { mutedText } from '../../../components/ui/styles';
import { useTokenQuery } from '../../../hooks/useTokenQuery';
import { vendorInsightsApi } from '../../../services/api/vendorInsights';
import type { VendorReview } from '../../insightTypes';
import { formatRating, ratingDistribution } from '../../utils/ratings';
import { useVendor } from '../../VendorContext';
import { PageHeader } from '../PageHeader';
import { KpiGrid } from '../shared/KpiGrid';
import { RatingDistribution } from './RatingDistribution';
import { ReviewItem } from './ReviewItem';

type ReviewFilter = 'all' | 'unreplied';

export function ReviewsPage() {
  const { token, logout, reviewsVersion } = useVendor();
  const query = useTokenQuery(token, vendorInsightsApi.reviews, logout);
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const { reload, setData, data } = query;

  useEffect(() => {
    if (reviewsVersion > 0) reload();
  }, [reviewsVersion, reload]);

  const reviews = useMemo(() => data?.reviews ?? [], [data]);
  const unreplied = reviews.filter((review) => !review.hidden && !review.vendorReply);
  const shown = filter === 'unreplied' ? unreplied : reviews;
  const buckets = useMemo(() => ratingDistribution(reviews), [reviews]);

  const applyReply = (next: VendorReview) =>
    setData((current) =>
      current ? { ...current, reviews: current.reviews.map((review) => (review.id === next.id ? next : review)) } : current
    );

  return (
    <div className="space-y-3">
      <PageHeader
        title="Reviews"
        subtitle="Ratings customers leave after a completed order."
        actions={
          <Button variant="secondary" loading={query.loading} icon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />} onClick={reload}>
            Refresh
          </Button>
        }
      />

      {query.error && <Alert tone="error">{query.error}</Alert>}
      {!data && query.loading && <div className={`py-10 text-center text-[13px] ${mutedText}`}>Loading reviews…</div>}

      {data && (
        <>
          <KpiGrid
            className="grid-cols-3"
            tiles={[
              { label: 'Rating', value: formatRating(data.ratingAverage, data.ratingCount), accent: true, hint: 'out of 5' },
              { label: 'Reviews', value: data.ratingCount.toLocaleString(), hint: 'in your rating' },
              { label: 'To reply', value: unreplied.length.toLocaleString(), hint: 'without a reply' },
            ]}
          />

          {reviews.length === 0 ? (
            <Card>
              <EmptyState icon={Star} title="No reviews yet">
                Customers can rate an order after it is completed. Reviews show up here so you can reply.
              </EmptyState>
            </Card>
          ) : (
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] [&>*]:min-w-0 items-start">
              <RatingDistribution buckets={buckets} />
              <Card
                title="Customer reviews"
                actions={
                  <Segmented<ReviewFilter>
                    label="Filter reviews"
                    value={filter}
                    onChange={setFilter}
                    options={[
                      { value: 'all', label: `All (${reviews.length})` },
                      { value: 'unreplied', label: `To reply (${unreplied.length})` },
                    ]}
                  />
                }
              >
                {shown.length === 0 ? (
                  <EmptyState icon={MessageSquareText} title="All caught up">
                    You have replied to every review.
                  </EmptyState>
                ) : (
                  <ul className="divide-y divide-[#0E0D0B]/[0.06] dark:divide-white/[0.06]">
                    {shown.map((review) => (
                      <ReviewItem key={review.id} review={review} onReplied={applyReply} />
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
