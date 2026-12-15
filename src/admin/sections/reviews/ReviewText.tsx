import { mutedText } from '../../../components/ui/styles';
import type { AdminReview } from '../../model/reviews';

export function ReviewText({ review }: { review: AdminReview }) {
  return (
    <div className="space-y-1 min-w-0">
      {review.comment ? (
        <div className="break-words whitespace-pre-line">{review.comment}</div>
      ) : (
        <div className={`italic ${mutedText}`}>No comment, rating only.</div>
      )}
      {review.vendorReply && (
        <div className="border-l-2 border-[#E8772E]/50 pl-2 text-[12px] break-words">
          <span className="font-semibold">Vendor reply: </span>
          <span className={mutedText}>{review.vendorReply}</span>
        </div>
      )}
    </div>
  );
}
