import { useCallback, useEffect, useMemo, useState } from 'react';
import { recentOrders, rememberOrder } from '../lib/recentOrders';
import type { Order } from '../types';
import { marketplaceApi } from './client';
import { customerApi } from './customerApi';
import { isActiveOrder, toOrder } from './orderMapper';
import type { OrderDto } from './types';

const ACTIVE_REFRESH_MS = 15_000;

function merge(primary: OrderDto[], extra: OrderDto[]): OrderDto[] {
  const seen = new Set(primary.map((order) => order.id));
  return [...primary, ...extra.filter((order) => !seen.has(order.id))].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function loadGuestOrders(): Promise<OrderDto[]> {
  const results = await Promise.allSettled(recentOrders().map((orderId) => marketplaceApi.order(orderId)));
  return results.flatMap((result) => (result.status === 'fulfilled' ? [result.value.order] : []));
}

export function useCustomerOrders(token: string | null) {
  const [dtos, setDtos] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [mine, guest] = await Promise.all([
          token ? customerApi.orders(token).then((result) => result.orders) : Promise.resolve([]),
          loadGuestOrders(),
        ]);
        if (cancelled) return;
        setDtos(merge(mine, guest));
        setError(null);
      } catch (caught) {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'Could not load your orders.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [token, version]);

  const orders: Order[] = useMemo(() => dtos.map(toOrder), [dtos]);
  const hasActive = orders.some(isActiveOrder);

  useEffect(() => {
    if (!hasActive) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') reload();
    }, ACTIVE_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [hasActive, reload]);

  const upsert = useCallback((dto: OrderDto) => {
    rememberOrder(dto.id);
    setDtos((current) => {
      const existing = current.find((entry) => entry.id === dto.id);
      return merge([existing ? { ...existing, ...dto } : dto], current);
    });
  }, []);

  const cancel = useCallback(
    async (orderId: string, reason: string) => {
      const result = await marketplaceApi.cancelOrder(orderId, reason);
      upsert(result.order);
      return toOrder(result.order);
    },
    [upsert]
  );

  return { orders, loading, error, reload, upsert, cancel };
}
