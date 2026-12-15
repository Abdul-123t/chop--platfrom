import { useCallback } from 'react';
import { adminOpsApi } from '../../../services/api/adminOps';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import type { AdminVendor } from '../../model/vendors';

export function useVendorOptions(): AdminVendor[] {
  const loader = useCallback(
    (token: string, signal: AbortSignal) => adminOpsApi.vendors(token, '', signal).then((result) => result.vendors),
    []
  );
  const { data } = useAdminQuery(loader);
  return [...(data ?? [])].sort((a, b) => a.businessName.localeCompare(b.businessName));
}
