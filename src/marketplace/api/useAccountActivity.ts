import { useCallback, useEffect, useState } from 'react';
import type { Review, SupportTicket } from '../types';
import { toReview, toTicket } from './accountMappers';
import { customerApi } from './customerApi';

interface Resource<T> {
  items: T[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

function useResource<T>(token: string | null, load: (token: string) => Promise<T[]>): Resource<T> & { setItems: (update: (items: T[]) => T[]) => void } {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!token) {
      setItems([]);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    load(token)
      .then((result) => {
        if (cancelled) return;
        setItems(result);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'Could not load this section.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, version, load]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { items, loading, error, reload, setItems };
}

const loadReviews = async (token: string) => (await customerApi.reviews(token)).reviews.map(toReview);
const loadTickets = async (token: string) => (await customerApi.tickets(token)).tickets.map(toTicket);

export function useCustomerReviews(token: string | null) {
  const resource = useResource<Review>(token, loadReviews);
  const { setItems } = resource;
  const submit = useCallback(
    async (orderId: string, rating: number, comment: string) => {
      if (!token) throw new Error('Sign in to review your order.');
      const result = await customerApi.review(token, orderId, rating, comment.trim());
      setItems((current) => [toReview(result.review), ...current]);
    },
    [token, setItems]
  );
  return { ...resource, submit };
}

export function useCustomerTickets(token: string | null) {
  return useResource<SupportTicket>(token, loadTickets);
}
