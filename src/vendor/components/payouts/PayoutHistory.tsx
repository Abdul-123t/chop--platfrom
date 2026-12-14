import { Wallet } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import { EmptyState } from '../../../components/ui/EmptyState';
import { mutedText } from '../../../components/ui/styles';
import { formatNaira } from '../../../utils/money';
import type { VendorPayout } from '../../insightTypes';
import { shortDate } from '../../utils/dates';
import { plural } from '../../utils/plural';

function PayoutRow({ payout }: { payout: VendorPayout }) {
  const paid = payout.status === 'PAID';
  return (
    <li className="py-2.5 space-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[15px] font-extrabold tabular-nums">{formatNaira(payout.net)}</span>
            <Badge tone={paid ? 'green' : 'orange'}>{paid ? 'Paid' : 'Processing'}</Badge>
          </div>
          <div className={`text-[12px] ${mutedText}`}>
            {plural(payout.orderCount, 'order')} · {formatNaira(payout.gross)} less {formatNaira(payout.commission)} commission
          </div>
        </div>
        <div className={`text-right text-[12px] shrink-0 ${mutedText}`}>
          <div>{paid ? `Paid ${shortDate(payout.paidAt)}` : `Created ${shortDate(payout.createdAt)}`}</div>
        </div>
      </div>
      {payout.reference && (
        <div className={`text-[12px] break-all ${mutedText}`}>
          Reference: <span className="font-semibold tabular-nums">{payout.reference}</span>
        </div>
      )}
      {payout.note && <div className={`text-[12px] break-words ${mutedText}`}>{payout.note}</div>}
    </li>
  );
}

export function PayoutHistory({ payouts }: { payouts: VendorPayout[] }) {
  return (
    <Card title={`Payout history${payouts.length ? ` · ${payouts.length}` : ''}`}>
      {payouts.length === 0 ? (
        <EmptyState icon={Wallet} title="No payouts yet">
          When CHOP sends money for your paid online orders, each transfer is listed here with its reference.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-[#0E0D0B]/[0.06] dark:divide-white/[0.06]">
          {payouts.map((payout) => (
            <PayoutRow key={payout.id} payout={payout} />
          ))}
        </ul>
      )}
    </Card>
  );
}
