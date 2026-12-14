import type { ReactNode } from 'react';
import { mutedText } from '../../components/ui/styles';

interface CardRowProps {
  title: ReactNode;
  subtitle?: ReactNode;
  aside?: ReactNode;
  badges?: ReactNode;
  meta?: ReactNode;
}

export function CardRow({ title, subtitle, aside, badges, meta }: CardRowProps) {
  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold leading-tight truncate">{title}</div>
          {subtitle && <div className={`text-[12px] truncate ${mutedText}`}>{subtitle}</div>}
        </div>
        {aside && <div className="text-[12px] font-semibold whitespace-nowrap tabular-nums text-right">{aside}</div>}
      </div>
      {badges && <div className="mt-1.5 flex flex-wrap gap-1">{badges}</div>}
      {meta && <div className={`mt-1 text-[12px] ${mutedText}`}>{meta}</div>}
    </div>
  );
}
