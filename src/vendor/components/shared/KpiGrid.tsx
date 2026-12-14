import { cardClass, mutedText } from '../../../components/ui/styles';

export interface KpiTile {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}

interface KpiGridProps {
  tiles: KpiTile[];
  className?: string;
}

export function KpiGrid({ tiles, className = 'grid-cols-2 lg:grid-cols-4' }: KpiGridProps) {
  return (
    <dl className={`grid gap-2 ${className}`}>
      {tiles.map((tile) => (
        <div key={tile.label} className={`${cardClass} px-3 py-2.5 min-w-0`}>
          <dt className={`text-[11px] font-semibold uppercase tracking-wide truncate ${mutedText}`}>{tile.label}</dt>
          <dd className={`text-xl font-extrabold tabular-nums truncate ${tile.accent ? 'text-[#E8772E]' : ''}`}>{tile.value}</dd>
          {tile.hint && <dd className={`text-[11px] truncate ${mutedText}`}>{tile.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
