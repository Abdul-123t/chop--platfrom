import React from 'react';
import { isActiveOrder } from '../../api/orderMapper';
import { useStore } from '../../lib/store';
import { STATUS_LABEL } from '../orders/orderSteps';

export const ActiveOrderBar: React.FC = () => {
  const { orders, setActiveOrderToTrack, setIsOrderTrackerOpen } = useStore();
  const order = orders.find(isActiveOrder);
  if (!order) return null;
  return (
    <div className="bg-[#141414] dark:bg-[var(--chop-surface)] text-white py-1.5 px-4 border-b border-[#C45B3A]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#C45B3A] animate-ping shrink-0" />
          <span className="truncate">
            Order <strong>#{order.orderNumber}</strong> · {order.vendorName}: <span className="text-[#E08A6C] font-semibold">{STATUS_LABEL[order.status]}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setActiveOrderToTrack(order);
            setIsOrderTrackerOpen(true);
          }}
          className="text-white underline hover:text-[#E08A6C] text-xs font-semibold shrink-0"
        >
          Track →
        </button>
      </div>
    </div>
  );
};
