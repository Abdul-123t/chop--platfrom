import React from 'react';
import { formatNaira } from '../../lib/constants';
import { useStore } from '../../lib/store';
import { isActiveOrder } from '../../api/orderMapper';

export const AccountStats: React.FC = () => {
  const { customerOrders, favoriteVendorIds, savedMenuItemIds } = useStore();
  const completed = customerOrders.filter((order) => order.status === 'completed');
  const tiles = [
    { label: 'Orders', value: String(customerOrders.length) },
    { label: 'Active', value: String(customerOrders.filter(isActiveOrder).length) },
    { label: 'Spent', value: formatNaira(completed.reduce((sum, order) => sum + order.total, 0)) },
    { label: 'Saved', value: String(favoriteVendorIds.length + savedMenuItemIds.length) },
  ];
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {tiles.map((tile) => (
        <div key={tile.label} className="p-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-center min-w-0">
          <p className="font-display font-bold text-sm text-[var(--chop-text)] truncate">{tile.value}</p>
          <p className="text-[10px] uppercase tracking-wider font-semibold text-[var(--chop-muted)]">{tile.label}</p>
        </div>
      ))}
    </div>
  );
};
