import { Plus } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { mutedText } from '../../../components/ui/styles';
import type { PayoutDue } from '../../model/payouts';
import { CardRow } from '../../shared/CardRow';
import type { Column } from '../../shared/ResponsiveList';
import { naira } from '../../utils/money';

function CreateButton({ due, onCreate }: { due: PayoutDue; onCreate: (due: PayoutDue) => void }) {
  return (
    <Button className="py-1 px-2.5 text-[12px]" icon={<Plus className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => onCreate(due)}>
      Create payout
    </Button>
  );
}

function BankBadge({ due }: { due: PayoutDue }) {
  return <Badge tone={due.bankReady ? 'green' : 'red'}>{due.bankReady ? 'Bank ready' : 'No bank details'}</Badge>;
}

export function dueColumns(onCreate: (due: PayoutDue) => void): Column<PayoutDue>[] {
  return [
    { header: 'Vendor', cell: (due) => <span className="font-semibold">{due.vendorName}</span> },
    { header: 'Orders', className: 'text-right tabular-nums', cell: (due) => due.orderCount.toLocaleString() },
    { header: 'Gross', className: 'text-right tabular-nums whitespace-nowrap', cell: (due) => naira(due.gross) },
    { header: 'Commission', className: 'text-right tabular-nums whitespace-nowrap', cell: (due) => naira(due.commission) },
    { header: 'Net', className: 'text-right tabular-nums whitespace-nowrap font-bold', cell: (due) => naira(due.net) },
    { header: 'Bank', cell: (due) => <BankBadge due={due} /> },
    { header: 'Action', cell: (due) => <CreateButton due={due} onCreate={onCreate} /> },
  ];
}

export function DueCard({ due, onCreate }: { due: PayoutDue; onCreate: (due: PayoutDue) => void }) {
  return (
    <div className="space-y-2">
      <CardRow
        title={due.vendorName}
        aside={naira(due.net)}
        badges={<BankBadge due={due} />}
        meta={`${due.orderCount} orders · gross ${naira(due.gross)} · commission ${naira(due.commission)}`}
      />
      <div className={`flex justify-end ${mutedText}`}>
        <CreateButton due={due} onCreate={onCreate} />
      </div>
    </div>
  );
}
