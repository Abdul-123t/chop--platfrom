import { Badge } from '../../../components/ui/Badge';
import type { AdminVendorBase } from '../../model/vendors';
import { VENDOR_STATE, vendorState } from './vendorStatus';

export function VendorStateBadge({ vendor }: { vendor: Pick<AdminVendorBase, 'activated' | 'suspended' | 'published'> }) {
  const meta = VENDOR_STATE[vendorState(vendor)];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
