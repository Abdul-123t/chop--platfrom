import { formatNaira } from '../../../utils/money';
import type { VendorPayouts } from '../../insightTypes';
import { plural } from '../../utils/plural';
import { KpiGrid } from '../shared/KpiGrid';

export function PayoutTiles({ data }: { data: VendorPayouts }) {
  const { upcoming, commissionPercent } = data;
  const paidOut = data.payouts.filter((payout) => payout.status === 'PAID').reduce((sum, payout) => sum + payout.net, 0);
  return (
    <KpiGrid
      className="grid-cols-2 lg:grid-cols-4"
      tiles={[
        { label: 'Next payout', value: formatNaira(upcoming.net), accent: true, hint: plural(upcoming.orderCount, 'online order') },
        { label: 'Online sales', value: formatNaira(upcoming.gross), hint: 'Not yet paid out' },
        { label: `Commission ${commissionPercent}%`, value: formatNaira(upcoming.commission), hint: 'CHOP fee' },
        { label: 'Paid out', value: formatNaira(paidOut), hint: plural(data.payouts.length, 'payout') },
      ]}
    />
  );
}
