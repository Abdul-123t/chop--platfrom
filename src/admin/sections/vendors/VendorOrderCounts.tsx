import { mutedText } from '../../../components/ui/styles';
import type { OrderStatus } from '../../model/orders';
import { ORDER_STATUS } from '../orders/orderMeta';

export function VendorOrderCounts({ counts }: { counts: Record<string, number> }) {
  const entries = (Object.keys(ORDER_STATUS) as OrderStatus[]).filter((status) => (counts[status] ?? 0) > 0);
  if (entries.length === 0) return <div className={`text-[13px] ${mutedText}`}>No orders yet.</div>;
  return (
    <dl className="grid grid-cols-2 min-[420px]:grid-cols-3 gap-1.5">
      {entries.map((status) => (
        <div key={status} className="rounded-lg border border-[#0E0D0B]/[0.08] dark:border-white/[0.06] px-2 py-1 min-w-0">
          <dt className={`text-[11px] truncate ${mutedText}`}>{ORDER_STATUS[status].label}</dt>
          <dd className="text-[14px] font-bold tabular-nums">{(counts[status] ?? 0).toLocaleString()}</dd>
        </div>
      ))}
    </dl>
  );
}
