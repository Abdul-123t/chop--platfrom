import { Card } from '../../../components/ui/Card';
import { mutedText } from '../../../components/ui/styles';
import type { RatingBucket } from '../../utils/ratings';

export function RatingDistribution({ buckets }: { buckets: RatingBucket[] }) {
  return (
    <Card title="Rating breakdown">
      <ul className="space-y-1.5">
        {buckets.map((bucket) => (
          <li key={bucket.stars} className="flex items-center gap-2 text-[12px]">
            <span className="w-8 shrink-0 font-semibold tabular-nums">{bucket.stars}★</span>
            <span className="flex-1 h-2 rounded-full bg-[#0E0D0B]/10 dark:bg-white/10 overflow-hidden">
              <span className="block h-full rounded-full bg-[#E8772E]" style={{ width: `${Math.round(bucket.share * 100)}%` }} />
            </span>
            <span className={`w-8 shrink-0 text-right tabular-nums ${mutedText}`}>{bucket.count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
