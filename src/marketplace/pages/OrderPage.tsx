import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, ReceiptText, XCircle } from 'lucide-react';
import { marketplaceApi } from '../api/client';
import { isActiveOrder, toOrder } from '../api/orderMapper';
import type { OrderDto } from '../api/types';
import { useStore } from '../lib/store';
import { rememberOrder } from '../lib/recentOrders';
import type { Order } from '../types';
import { StatePanel } from '../components/common/StatePanel';
import { errorBox, successBox } from '../components/common/styles';
import { OrderTrackerBody } from '../components/orders/OrderTrackerBody';
import { usePaymentReturn } from './usePaymentReturn';

const POLL_MS = 10_000;

export const OrderPage: React.FC<{ orderId: string }> = ({ orderId }) => {
  const { setActiveView, reloadOrders } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const accept = useCallback(
    (dto: OrderDto) => {
      rememberOrder(dto.id);
      setOrder(toOrder(dto));
      reloadOrders();
    },
    [reloadOrders]
  );
  const payment = usePaymentReturn(orderId, accept);

  useEffect(() => {
    const controller = new AbortController();
    marketplaceApi
      .order(orderId, controller.signal)
      .then((result) => {
        setOrder(toOrder(result.order));
        rememberOrder(result.order.id);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : 'Could not load this order.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [orderId, version]);

  useEffect(() => {
    document.title = order ? `Order ${order.orderNumber} · CHOP` : 'Your order · CHOP';
  }, [order]);

  const active = order ? isActiveOrder(order) : false;
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') setVersion((value) => value + 1);
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [active]);

  return (
    <section className="max-w-lg mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-3">
      <button type="button" onClick={() => setActiveView('marketplace')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)]">
        <ArrowLeft className="w-4 h-4" />
        Back to Marketplace
      </button>

      {payment.phase === 'verifying' && (
        <div className={successBox}>
          <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
          <span>Confirming your payment…</span>
        </div>
      )}
      {payment.phase === 'paid' && (
        <div className={successBox} role="status">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Payment received. The kitchen has your order.</span>
        </div>
      )}
      {payment.phase === 'failed' && (
        <div className={errorBox} role="alert">
          <XCircle className="w-4 h-4 shrink-0" />
          <span>{payment.message}</span>
        </div>
      )}

      {order ? (
        <>
          <div className="flex items-baseline justify-between gap-2">
            <h1 className="font-display font-extrabold text-lg text-[var(--chop-text)]">Order #{order.orderNumber}</h1>
            <span className="text-[11px] text-[var(--chop-muted)]">{new Date(order.createdAt).toLocaleString('en-NG')}</span>
          </div>
          <OrderTrackerBody order={order} onChange={setOrder} />
        </>
      ) : loading ? (
        <StatePanel loading title="Loading your order…" />
      ) : (
        <StatePanel tone="error" icon={ReceiptText} title="Order not found" text={error ?? 'Check the link and try again.'} action={{ label: 'Try again', onClick: () => setVersion((v) => v + 1) }} />
      )}
    </section>
  );
};
