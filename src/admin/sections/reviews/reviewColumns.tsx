import { Badge } from '../../../components/ui/Badge';
import { mutedText } from '../../../components/ui/styles';
import type { AdminReview } from '../../model/reviews';
import type { Column } from '../../shared/ResponsiveList';
import { formatDate } from '../../utils/format';
import { ReviewHideButton } from './ReviewHideButton';
import { ReviewText } from './ReviewText';
import { Stars } from './Stars';

export function reviewColumns(onUpdated: (review: AdminReview) => void): Column<AdminReview>[] {
  return [
    {
      header: 'Rating',
      cell: (review) => (
        <div className="space-y-1">
          <Stars rating={review.rating} />
          {review.hidden && (
            <div>
              <Badge tone="red">Hidden</Badge>
            </div>
          )}
        </div>
      ),
    },
    { header: 'Review', className: 'w-[45%]', cell: (review) => <ReviewText review={review} /> },
    {
      header: 'Vendor',
      cell: (review) => (
        <>
          <div className="font-medium">{review.vendorName}</div>
          <div className={`text-[12px] ${mutedText}`}>
            {review.authorName} · {review.orderCode}
          </div>
        </>
      ),
    },
    { header: 'Date', cell: (review) => <span className={`whitespace-nowrap ${mutedText}`}>{formatDate(review.createdAt)}</span> },
    { header: 'Action', cell: (review) => <ReviewHideButton review={review} onUpdated={onUpdated} /> },
  ];
}

export function ReviewCard({ review, onUpdated }: { review: AdminReview; onUpdated: (review: AdminReview) => void }) {
  return (
    <div className="space-y-1.5 text-[13px]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold truncate">{review.vendorName}</div>
          <div className={`text-[12px] truncate ${mutedText}`}>
            {review.authorName} · {review.orderCode} · {formatDate(review.createdAt)}
          </div>
        </div>
        <Stars rating={review.rating} />
      </div>
      <ReviewText review={review} />
      <div className="flex items-center justify-between gap-2">
        {review.hidden ? <Badge tone="red">Hidden</Badge> : <span />}
        <ReviewHideButton review={review} onUpdated={onUpdated} />
      </div>
    </div>
  );
}
