import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { fieldClass, mutedText } from '../../../components/ui/styles';
import { useAuthorizedAction } from '../../../hooks/useAuthorizedAction';
import { vendorInsightsApi } from '../../../services/api/vendorInsights';
import type { VendorReview } from '../../insightTypes';
import { useVendor } from '../../VendorContext';

interface ReplyFormProps {
  review: VendorReview;
  onSaved: (review: VendorReview) => void;
  onCancel?: () => void;
}

export function ReplyForm({ review, onSaved, onCancel }: ReplyFormProps) {
  const { token, logout } = useVendor();
  const action = useAuthorizedAction(logout);
  const [text, setText] = useState(review.vendorReply);
  const trimmed = text.trim();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    const result = await action.run(() => vendorInsightsApi.reply(token, review.id, trimmed));
    if (result) onSaved(result.review);
  };

  return (
    <form onSubmit={submit} className="space-y-1.5">
      <textarea
        aria-label={`Reply to ${review.authorName}`}
        rows={2}
        maxLength={500}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Thank the customer or respond to their feedback. Your reply is public."
        className={`${fieldClass} resize-y text-[13px]`}
      />
      {action.error && <Alert tone="error">{action.error}</Alert>}
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[11px] tabular-nums ${mutedText}`}>{text.length}/500</span>
        <div className="flex gap-1.5">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={action.pending} disabled={!trimmed} icon={<Send className="w-3.5 h-3.5" aria-hidden="true" />}>
            {review.vendorReply ? 'Update reply' : 'Reply'}
          </Button>
        </div>
      </div>
    </form>
  );
}
