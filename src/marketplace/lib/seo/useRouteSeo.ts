import { useEffect, useMemo } from 'react';
import { useStore } from '../store';
import { findVendorBySlug } from '../taxonomy';
import { applySeoHeadMetadata } from './applySeo';
import { resolveRouteSeoMetadata } from './routeSeo';

export function useRouteSeo(storeMissing: boolean) {
  const { activeView, route, approvedVendors, menuItems } = useStore();
  const storeVendor = useMemo(
    () => (route.storeSlug ? findVendorBySlug(approvedVendors, route.storeSlug) ?? null : null),
    [route.storeSlug, approvedVendors]
  );

  useEffect(() => {
    const vendorMenu = storeVendor ? menuItems.filter((item) => item.vendorId === storeVendor.id) : [];
    applySeoHeadMetadata(resolveRouteSeoMetadata({ activeView, storeVendor, storeMissing, vendorMenu }));
  }, [activeView, storeVendor, storeMissing, menuItems]);
}
