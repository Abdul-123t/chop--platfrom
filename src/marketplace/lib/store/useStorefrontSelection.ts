import { useCallback, useEffect, useRef, useState } from 'react';
import type { Vendor } from '../../types';
import type { ParsedRoute } from '../routes';
import { findVendorBySlug, getVendorSlug } from '../taxonomy';

function legacyStoreParam(): string | null {
  try {
    return new URLSearchParams(window.location.search).get('store');
  } catch {
    return null;
  }
}

type Navigate = (path: string, options?: { replace?: boolean; keepScroll?: boolean }) => void;

export function useStorefrontSelection(route: ParsedRoute, vendors: Vendor[], navigateTo: Navigate) {
  const [selected, setSelected] = useState<Vendor | null>(null);
  const returnPath = useRef('/');
  const requested = route.storeSlug ?? legacyStoreParam();

  useEffect(() => {
    if (!requested) {
      setSelected(null);
      return;
    }
    const found = findVendorBySlug(vendors, requested);
    if (found) setSelected(found);
  }, [requested, vendors]);

  const setSelectedVendorStorefront = useCallback((vendor: Vendor | null) => {
    setSelected(vendor);
    const path = window.location.pathname;
    if (vendor) {
      if (!path.startsWith('/v/')) returnPath.current = `${path}${window.location.search.replace(/[?&]store=[^&]*/, '')}`;
      navigateTo(`/v/${encodeURIComponent(getVendorSlug(vendor))}`, { replace: true, keepScroll: true });
      return;
    }
    if (path.startsWith('/v/') || legacyStoreParam()) navigateTo(returnPath.current || '/', { replace: true, keepScroll: true });
  }, [navigateTo]);

  return { selectedVendorStorefront: selected, setSelectedVendorStorefront, requestedStoreSlug: requested };
}
