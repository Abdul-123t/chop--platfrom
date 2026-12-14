import { formatNaira } from '../../../utils/money';
import type { VendorProfile, VendorStats } from '../../types';
import { plural } from '../../utils/plural';
import { formatRating } from '../../utils/ratings';
import { KpiGrid } from '../shared/KpiGrid';

interface StatTilesProps {
  stats: VendorStats;
  vendor: Pick<VendorProfile, 'ratingAverage' | 'ratingCount'>;
}

export function StatTiles({ stats, vendor }: StatTilesProps) {
  return (
    <KpiGrid
      className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
      tiles={[
        { label: 'Orders today', value: stats.today.orders.toLocaleString() },
        { label: 'Sales today', value: formatNaira(stats.today.sales), accent: true },
        { label: 'In progress', value: stats.active.toLocaleString() },
        { label: 'Week orders', value: stats.week.orders.toLocaleString() },
        { label: 'Week sales', value: formatNaira(stats.week.sales) },
        {
          label: 'Rating',
          value: vendor.ratingCount > 0 ? `${formatRating(vendor.ratingAverage, vendor.ratingCount)}★` : '–',
          hint: vendor.ratingCount > 0 ? plural(vendor.ratingCount, 'review') : 'No reviews yet',
        },
      ]}
    />
  );
}
