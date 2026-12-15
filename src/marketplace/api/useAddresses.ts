import { useCallback, useEffect, useState } from 'react';
import type { CustomerAddress } from '../types';
import { fromAddress, toAddress } from './accountMappers';
import { customerApi } from './customerApi';

export function useAddresses(token: string | null) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!token) {
      setAddresses([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    customerApi
      .addresses(token)
      .then((result) => {
        if (cancelled) return;
        setAddresses(result.addresses.map(toAddress));
        setError(null);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'Could not load your addresses.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, version]);

  const save = useCallback(
    async (address: Omit<CustomerAddress, 'id'>) => {
      if (!token) throw new Error('Sign in to save addresses.');
      const result = await customerApi.addAddress(token, fromAddress(address));
      const saved = toAddress(result.address);
      setAddresses((current) => [saved, ...current.map((entry) => (saved.isDefault ? { ...entry, isDefault: false } : entry))]);
    },
    [token]
  );

  const remove = useCallback(
    async (addressId: string) => {
      if (!token) return;
      await customerApi.deleteAddress(token, addressId);
      setAddresses((current) => current.filter((entry) => entry.id !== addressId));
    },
    [token]
  );

  const makeDefault = useCallback(
    async (addressId: string) => {
      if (!token) return;
      await customerApi.updateAddress(token, addressId, { isDefault: true });
      setAddresses((current) =>
        current
          .map((entry) => ({ ...entry, isDefault: entry.id === addressId }))
          .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
      );
    },
    [token]
  );

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return { addresses, loading, error, save, remove, makeDefault, reload };
}
