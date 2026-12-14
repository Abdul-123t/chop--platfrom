import type { PlatformSettings } from '../../model/settings';

export interface SettingsDraft {
  serviceFee: string;
  commissionPercent: string;
  payOnDeliveryEnabled: boolean;
  onlinePaymentEnabled: boolean;
  orderingPaused: boolean;
  announcement: string;
  supportWhatsapp: string;
  supportEmail: string;
}

export function toDraft(settings: PlatformSettings): SettingsDraft {
  return {
    ...settings,
    serviceFee: String(settings.serviceFee),
    commissionPercent: String(settings.commissionPercent),
  };
}

export type DraftErrors = Partial<Record<keyof SettingsDraft, string>>;

export function validateDraft(draft: SettingsDraft): DraftErrors {
  const errors: DraftErrors = {};
  const fee = Number(draft.serviceFee);
  if (draft.serviceFee.trim() === '' || !Number.isInteger(fee) || fee < 0 || fee > 10_000) {
    errors.serviceFee = 'Whole naira between 0 and 10,000.';
  }
  const commission = Number(draft.commissionPercent);
  if (draft.commissionPercent.trim() === '' || Number.isNaN(commission) || commission < 0 || commission > 50) {
    errors.commissionPercent = 'Between 0 and 50.';
  }
  if (draft.supportEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.supportEmail.trim())) {
    errors.supportEmail = 'Enter a valid email or leave empty.';
  }
  if (draft.supportWhatsapp.trim().length > 20) errors.supportWhatsapp = 'Up to 20 characters.';
  if (draft.announcement.trim().length > 200) errors.announcement = 'Up to 200 characters.';
  return errors;
}

export function changedFields(draft: SettingsDraft, settings: PlatformSettings): Partial<PlatformSettings> {
  const next: PlatformSettings = {
    serviceFee: Number(draft.serviceFee),
    commissionPercent: Number(draft.commissionPercent),
    payOnDeliveryEnabled: draft.payOnDeliveryEnabled,
    onlinePaymentEnabled: draft.onlinePaymentEnabled,
    orderingPaused: draft.orderingPaused,
    announcement: draft.announcement.trim(),
    supportWhatsapp: draft.supportWhatsapp.trim(),
    supportEmail: draft.supportEmail.trim(),
  };
  const changes: Partial<PlatformSettings> = {};
  for (const key of Object.keys(next) as Array<keyof PlatformSettings>) {
    if (next[key] !== settings[key]) Object.assign(changes, { [key]: next[key] });
  }
  return changes;
}
