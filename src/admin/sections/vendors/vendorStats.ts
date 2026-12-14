import type { AdminVendor } from '../../model/vendors';
import { vendorState } from './vendorStatus';

export function vendorStats(vendors: AdminVendor[]) {
  const states = vendors.map(vendorState);
  const rated = vendors.filter((vendor) => vendor.ratingCount > 0);
  return {
    total: vendors.length,
    live: states.filter((state) => state === 'live').length,
    notLive: states.filter((state) => state === 'not_live').length,
    invitePending: states.filter((state) => state === 'invite_pending').length,
    paused: states.filter((state) => state === 'paused').length,
    averageRating: rated.length > 0 ? rated.reduce((sum, vendor) => sum + vendor.ratingAverage, 0) / rated.length : 0,
  };
}
