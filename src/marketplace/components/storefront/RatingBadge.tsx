import React from 'react';
import { Star } from 'lucide-react';

export const RatingBadge: React.FC<{ rating: number; count: number; className?: string }> = ({ rating, count, className = '' }) => {
  if (count === 0) return <span className={`text-[11px] ${className}`}>New on CHOP</span>;
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${className}`}>
      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
      {rating.toFixed(1)}
      <span className="font-normal opacity-80">({count} review{count === 1 ? '' : 's'})</span>
    </span>
  );
};
