import { useEffect, useRef, useState } from 'react';
import { marketplaceApi } from '../api/client';
import type { OrderDto } from '../api/types';

export type PaymentOutcome = { phase: 'idle' } | { phase: 'verifying' } | { phase: 'paid' } | { phase: 'failed'; message: string };

export function usePaymentReturn(orderId: string, onOrder: (order: OrderDto) => void): PaymentOutcome {
  const [outcome, setOutcome] = useState<PaymentOutcome>({ phase: 'idle' });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') !== 'return') return;
    started.current = true;
    const transactionId = params.get('transaction_id') ?? undefined;
    const cancelled = params.get('status') === 'cancelled';
    window.history.replaceState(null, '', `/order/${encodeURIComponent(orderId)}`);
    if (cancelled && !transactionId) {
      setOutcome({ phase: 'failed', message: 'Payment was cancelled. You can try again or cancel the order.' });
      return;
    }
    setOutcome({ phase: 'verifying' });
    marketplaceApi
      .verifyPayment(orderId, transactionId)
      .then((result) => {
        onOrder(result.order);
        setOutcome(
          result.order.paymentStatus === 'PAID'
            ? { phase: 'paid' }
            : { phase: 'failed', message: 'We could not confirm your payment yet. If you were charged, it will update shortly.' }
        );
      })
      .catch((caught: unknown) => setOutcome({ phase: 'failed', message: caught instanceof Error ? caught.message : 'Could not confirm your payment.' }));
  }, [orderId, onOrder]);

  return outcome;
}
