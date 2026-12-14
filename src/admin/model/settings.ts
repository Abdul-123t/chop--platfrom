export interface PlatformSettings {
  serviceFee: number;
  commissionPercent: number;
  payOnDeliveryEnabled: boolean;
  onlinePaymentEnabled: boolean;
  supportWhatsapp: string;
  supportEmail: string;
  orderingPaused: boolean;
  announcement: string;
}

export interface SettingsResult {
  settings: PlatformSettings;
  paymentsConfigured: boolean;
  googleConfigured?: boolean;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  lastLoginAt: string;
  createdAt: string;
}

export interface AdminIdentity {
  email: string;
  name: string | null;
}
