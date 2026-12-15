import type { AdminVendorBase } from '../../model/vendors';

type Tone = 'orange' | 'green' | 'neutral' | 'red';

export type VendorState = 'live' | 'not_live' | 'paused' | 'invite_pending';

export const VENDOR_STATE: Record<VendorState, { label: string; tone: Tone }> = {
  live: { label: 'Live', tone: 'green' },
  not_live: { label: 'Not live', tone: 'orange' },
  paused: { label: 'Paused', tone: 'red' },
  invite_pending: { label: 'Invite pending', tone: 'neutral' },
};

export function vendorState(vendor: Pick<AdminVendorBase, 'activated' | 'suspended' | 'published'>): VendorState {
  if (vendor.suspended) return 'paused';
  if (!vendor.activated) return 'invite_pending';
  return vendor.published ? 'live' : 'not_live';
}

export function ratingLabel(vendor: Pick<AdminVendorBase, 'ratingAverage' | 'ratingCount'>): string {
  return vendor.ratingCount > 0 ? `★ ${vendor.ratingAverage.toFixed(1)} (${vendor.ratingCount})` : 'No ratings';
}

export function bankReady(vendor: Pick<AdminVendorBase, 'bankName' | 'accountNumber' | 'accountName'>): boolean {
  return Boolean(vendor.bankName && vendor.accountNumber && vendor.accountName);
}
