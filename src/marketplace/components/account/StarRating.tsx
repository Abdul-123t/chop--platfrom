import React from 'react';
import { Star } from 'lucide-react';

export const StarRating: React.FC<{ value: number; onChange?: (value: number) => void; size?: string }> = ({ value, onChange, size = 'w-5 h-5' }) => (
  <div className="flex items-center gap-0.5" role={onChange ? 'radiogroup' : undefined} aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((star) =>
      onChange ? (
        <button key={star} type="button" role="radio" aria-checked={value === star} aria-label={`${star} star${star > 1 ? 's' : ''}`} onClick={() => onChange(star)} className="p-0.5">
          <Star className={`${size} ${star <= value ? 'fill-amber-400 text-amber-400' : 'text-[var(--chop-border)]'}`} />
        </button>
      ) : (
        <Star key={star} className={`${size} ${star <= value ? 'fill-amber-400 text-amber-400' : 'text-[var(--chop-border)]'}`} />
      )
    )}
  </div>
);
