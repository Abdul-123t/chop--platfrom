import type { ReactNode } from 'react';
import { cardClass, mutedText } from '../../components/ui/styles';

interface KpiTileProps {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  accent?: boolean;
}

export function KpiTile({ label, value, hint, accent }: KpiTileProps) {
  return (
    <div className={`${cardClass} px-3 py-2 min-w-0`}>
      <dt className={`text-[11px] font-semibold uppercase tracking-wide truncate ${mutedText}`}>{label}</dt>
      <dd className={`text-lg font-extrabold tabular-nums truncate ${accent ? 'text-[#E8772E]' : ''}`}>{value}</dd>
      {hint && <dd className={`text-[11px] truncate ${mutedText}`}>{hint}</dd>}
    </div>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-2 min-[520px]:grid-cols-3 xl:grid-cols-6 gap-2">{children}</dl>;
}
