import React, { useState } from 'react';
import { Receipt, WifiOff } from 'lucide-react';
import { useCustomerReviews } from '../../api/useAccountActivity';
import { useStore } from '../../lib/store';
import { StatePanel } from '../common/StatePanel';
import { errorBox, noticeBox } from '../common/styles';
import { AccountOrderCard } from './AccountOrderCard';

export const OrdersTab: React.FC = () => {
  const {
    customerOrders,
    ordersLoading,
    ordersError,
    reloadOrders,
    authToken,
    setActiveOrderToTrack,
    setIsOrderTrackerOpen,
    reorderPastOrder,
    payForOrder,
    setActiveView,
    reloadMarketplace,
  } = useStore();
  const reviews = useCustomerReviews(authToken);
  const [notice, setNotice] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);

  if (ordersLoading && customerOrders.length === 0) return <StatePanel loading title="Loading your orders…" compact />;
  if (ordersError && customerOrders.length === 0) {
    return <StatePanel tone="error" icon={WifiOff} title="Could not load orders" text={ordersError} action={{ label: 'Try again', onClick: reloadOrders }} compact />;
  }
  if (customerOrders.length === 0) {
    return (
      <StatePanel
        icon={Receipt}
        title="No orders yet"
        text="When you order on CHOP, live tracking, ratings and one-tap reorder appear here."
        action={{ label: 'Find food', onClick: () => setActiveView('marketplace') }}
        compact
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {notice && <div className={notice.tone === 'error' ? errorBox : noticeBox}>{notice.text}</div>}
      {reviews.error && <p className="text-[11px] text-[var(--chop-muted)]">Ratings could not load: {reviews.error}</p>}
      {customerOrders.map((order) => (
        <AccountOrderCard
          key={order.id}
          order={order}
          review={reviews.items.find((review) => review.orderId === order.id)}
          onTrack={() => {
            setActiveOrderToTrack(order);
            setIsOrderTrackerOpen(true);
          }}
          onReorder={() => {
            const result = reorderPastOrder(order);
            setNotice(result.message ? { tone: result.success ? 'info' : 'error', text: result.message } : null);
          }}
          onPay={() => {
            setNotice(null);
            payForOrder(order.id).catch((caught: unknown) =>
              setNotice({ tone: 'error', text: caught instanceof Error ? caught.message : 'Could not start payment.' })
            );
          }}
          onReview={async (rating, comment) => {
            await reviews.submit(order.id, rating, comment);
            reloadMarketplace();
          }}
        />
      ))}
    </div>
  );
};
