import { Check } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { mutedText } from '../../../components/ui/styles';
import type { Payout } from '../../model/payouts';
import type { Column } from '../../shared/ResponsiveList';
import { formatDate } from '../../utils/format';
import { naira } from '../../utils/money';
import { BankCell } from './BankCell';

function StatusCell({ payout, onMarkPaid }: { payout: Payout; onMarkPaid: (payout: Payout) => void }) {
  if (payout.status === 'PAID') {
    return (
      <div className="space-y-0.5">
        <Badge tone="green">Paid</Badge>
        <div className={`text-[12px] break-all ${mutedText}`}>
          {payout.reference} · {formatDate(payout.paidAt)}
        </div>
      </div>
    );
  }
  return (
    <Button className="py-1 px-2.5 text-[12px]" icon={<Check className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => onMarkPaid(payout)}>
      Mark paid
    </Button>
  );
}

export function historyColumns(onMarkPaid: (payout: Payout) => void): Column<Payout>[] {
  return [
    {
      header: 'Created',
      cell: (payout) => (
        <>
          <div className="whitespace-nowrap">{formatDate(payout.createdAt)}</div>
          <div className={`text-[12px] ${mutedText}`}>{payout.createdBy}</div>
        </>
      ),
    },
    {
      header: 'Vendor',
      cell: (payout) => (
        <>
          <div className="font-semibold">{payout.vendorName}</div>
          {payout.note && <div className={`text-[12px] ${mutedText}`}>{payout.note}</div>}
        </>
      ),
    },
    { header: 'Orders', className: 'text-right tabular-nums', cell: (payout) => payout.orderCount.toLocaleString() },
    {
      header: 'Net',
      className: 'text-right whitespace-nowrap',
      cell: (payout) => (
        <>
          <div className="font-bold tabular-nums">{naira(payout.net)}</div>
          <div className={`text-[12px] tabular-nums ${mutedText}`}>
            {naira(payout.gross)} − {naira(payout.commission)}
          </div>
        </>
      ),
    },
    { header: 'Bank', cell: (payout) => <BankCell bank={payout.bank} /> },
    { header: 'Status', cell: (payout) => <StatusCell payout={payout} onMarkPaid={onMarkPaid} /> },
  ];
}

export function PayoutCard({ payout, onMarkPaid }: { payout: Payout; onMarkPaid: (payout: Payout) => void }) {
  return (
    <div className="space-y-2 text-[13px]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold truncate">{payout.vendorName}</div>
          <div className={`text-[12px] ${mutedText}`}>
            {formatDate(payout.createdAt)} · {payout.orderCount} orders
          </div>
        </div>
        <div className="text-right">
          <div className="font-bold tabular-nums">{naira(payout.net)}</div>
          <div className={`text-[11px] tabular-nums ${mutedText}`}>
            {naira(payout.gross)} − {naira(payout.commission)}
          </div>
        </div>
      </div>
      <BankCell bank={payout.bank} />
      <StatusCell payout={payout} onMarkPaid={onMarkPaid} />
    </div>
  );
}
