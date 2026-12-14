import { useState } from 'react';
import { Star } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Card } from '../../../components/ui/Card';
import { Segmented } from '../../../components/ui/Segmented';
import { adminCareApi } from '../../../services/api/adminCare';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import type { AdminReview } from '../../model/reviews';
import { KpiGrid, KpiTile } from '../../shared/KpiTile';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { ReviewCard, reviewColumns } from './reviewColumns';

type Visibility = 'all' | 'visible' | 'hidden' | 'low';

const FILTERS: Array<{ value: Visibility; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'low', label: '1–2 stars' },
  { value: 'visible', label: 'Visible' },
  { value: 'hidden', label: 'Hidden' },
];

function loadReviews(token: string, signal: AbortSignal) {
  return adminCareApi.reviews(token, signal).then((result) => result.reviews);
}

function matches(review: AdminReview, filter: Visibility): boolean {
  if (filter === 'visible') return !review.hidden;
  if (filter === 'hidden') return review.hidden;
  if (filter === 'low') return review.rating <= 2;
  return true;
}

export function ReviewsSection() {
  const [filter, setFilter] = useState<Visibility>('all');
  const reviews = useAdminQuery(loadReviews, 'reviews');
  const all = reviews.data ?? [];
  const list = all.filter((review) => matches(review, filter));
  const visible = all.filter((review) => !review.hidden);
  const average = visible.length > 0 ? visible.reduce((sum, review) => sum + review.rating, 0) / visible.length : 0;

  const handleUpdated = (updated: AdminReview) => {
    reviews.setData((current) => current?.map((review) => (review.id === updated.id ? updated : review)) ?? current);
  };

  return (
    <>
      {reviews.data && (
        <KpiGrid>
          <KpiTile label="Reviews" value={all.length.toLocaleString()} />
          <KpiTile label="Avg rating" value={average ? `★ ${average.toFixed(1)}` : '—'} hint="Visible reviews" accent />
          <KpiTile label="1–2 stars" value={all.filter((review) => review.rating <= 2).length.toLocaleString()} />
          <KpiTile label="Vendor replied" value={all.filter((review) => review.vendorReply).length.toLocaleString()} />
          <KpiTile label="Hidden" value={all.filter((review) => review.hidden).length.toLocaleString()} />
        </KpiGrid>
      )}
      <Card title="Reviews" actions={<RefreshButton loading={reviews.loading} onClick={reviews.reload} />}>
        <div className="space-y-3">
          <Segmented<Visibility> label="Filter reviews" value={filter} onChange={setFilter} options={FILTERS} />
          {reviews.data && reviews.error && <Alert tone="error">{reviews.error}</Alert>}
          <ListState
            loading={reviews.loading}
            error={reviews.error}
            hasData={Boolean(reviews.data)}
            isEmpty={list.length === 0}
            onRetry={reviews.reload}
            loadingLabel="Loading reviews…"
            empty={{
              icon: Star,
              title: all.length === 0 ? 'No reviews yet' : 'No reviews in this view',
              text:
                all.length === 0
                  ? 'Customers can rate completed orders from their account. Reviews show up here.'
                  : 'Pick another filter to see the rest.',
            }}
          >
            <ResponsiveList
              label="Reviews"
              items={list}
              columns={reviewColumns(handleUpdated)}
              getKey={(review) => review.id}
              renderCard={(review) => <ReviewCard review={review} onUpdated={handleUpdated} />}
            />
          </ListState>
        </div>
      </Card>
    </>
  );
}
