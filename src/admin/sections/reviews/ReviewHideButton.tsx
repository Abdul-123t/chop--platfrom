import { Eye, EyeOff } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { adminCareApi } from '../../../services/api/adminCare';
import { useAdminAction } from '../../hooks/useAdminAction';
import type { AdminReview } from '../../model/reviews';

interface ReviewHideButtonProps {
  review: AdminReview;
  onUpdated: (review: AdminReview) => void;
}

export function ReviewHideButton({ review, onUpdated }: ReviewHideButtonProps) {
  const { run, pending, error, token } = useAdminAction();

  const toggle = async () => {
    if (!review.hidden && !window.confirm('Hide this review from the vendor page? The rating is removed from their average.')) return;
    const result = await run(() => adminCareApi.setReviewHidden(token, review.id, !review.hidden));
    if (result) onUpdated(result.review);
  };

  return (
    <div className="flex flex-col items-start gap-0.5">
      <Button
        variant="secondary"
        className="py-1 px-2.5 text-[12px]"
        loading={pending}
        icon={review.hidden ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />}
        onClick={(event) => {
          event.stopPropagation();
          void toggle();
        }}
      >
        {review.hidden ? 'Unhide' : 'Hide'}
      </Button>
      {error && <span className="text-[11px] text-[#B91C1C] dark:text-[#F87171]">{error}</span>}
    </div>
  );
}
