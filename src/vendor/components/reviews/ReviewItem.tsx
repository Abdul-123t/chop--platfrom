import { useState } from 'react';
import { EyeOff, Pencil } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { mutedText } from '../../../components/ui/styles';
import type { VendorReview } from '../../insightTypes';
import { shortDate } from '../../utils/dates';
import { ReplyForm } from './ReplyForm';
import { Stars } from './Stars';

interface ReviewItemProps {
  review: VendorReview;
  onReplied: (review: VendorReview) => void;
}

export function ReviewItem({ review, onReplied }: ReviewItemProps) {
  const [editing, setEditing] = useState(false);

  const saved = (next: VendorReview) => {
    setEditing(false);
    onReplied(next);
  };

  return (
    <li className={`py-3 space-y-1.5 ${review.hidden ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Stars rating={review.rating} />
        <span className="text-[13px] font-semibold">{review.authorName}</span>
        <span className={`text-[12px] ${mutedText}`}>
          {review.orderCode} · {shortDate(review.createdAt)}
        </span>
        {review.hidden && (
          <Badge tone="red">
            <EyeOff className="w-3 h-3 mr-1" aria-hidden="true" />
            Hidden by CHOP
          </Badge>
        )}
      </div>

      {review.comment ? (
        <p className="text-[13px] break-words">{review.comment}</p>
      ) : (
        <p className={`text-[12px] italic ${mutedText}`}>No comment, rating only.</p>
      )}

      {review.hidden ? (
        <p className={`text-[12px] ${mutedText}`}>Hidden reviews are not shown to customers or counted in your rating, and cannot be replied to.</p>
      ) : review.vendorReply && !editing ? (
        <div className="rounded-xl bg-[#0E0D0B]/[0.04] dark:bg-white/[0.04] px-3 py-2 text-[13px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wide text-[#B9441A] dark:text-[#E8772E]">Your reply</span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className={`inline-flex items-center gap-1 text-[12px] font-semibold hover:text-[#E8772E] cursor-pointer ${mutedText}`}
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              Edit
            </button>
          </div>
          <p className="break-words">{review.vendorReply}</p>
        </div>
      ) : (
        <ReplyForm review={review} onSaved={saved} onCancel={editing ? () => setEditing(false) : undefined} />
      )}
    </li>
  );
}
