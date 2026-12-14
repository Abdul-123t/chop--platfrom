import { Star } from 'lucide-react';

export function Stars({ rating, size = 'w-3.5 h-3.5' }: { rating: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={`${size} ${value <= Math.round(rating) ? 'fill-[#E8772E] text-[#E8772E]' : 'text-[#0E0D0B]/20 dark:text-white/20'}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
