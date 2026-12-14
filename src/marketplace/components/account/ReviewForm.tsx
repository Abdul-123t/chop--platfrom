import React, { useState } from 'react';
import { errorBox, inputClass, primaryButton, secondaryButton } from '../common/styles';
import { StarRating } from './StarRating';

interface Props {
  vendorName: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
  onCancel: () => void;
}

export const ReviewForm: React.FC<Props> = ({ vendorName, onSubmit, onCancel }) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating < 1) {
      setError('Pick 1 to 5 stars.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(rating, comment);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save your review.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-2 pt-2 border-t border-[var(--chop-border)]">
      <p className="text-[11px] font-semibold text-[var(--chop-text)]">How was your food from {vendorName}?</p>
      <StarRating value={rating} onChange={setRating} />
      <textarea aria-label="Review comment" rows={2} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Optional: what did you enjoy?" className={inputClass} />
      {error && <div className={errorBox}>{error}</div>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancel
        </button>
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? 'Saving…' : 'Submit review'}
        </button>
      </div>
    </form>
  );
};
