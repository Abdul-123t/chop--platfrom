import type { DeliveryArea } from '../types';

export const BUSINESS_TYPES = [
  'Restaurant',
  'Bukka / Local Kitchen',
  'Street-Food Seller',
  'Online Food Vendor',
  'Independent Kitchen',
  'Private Chef',
  'Bakery & Pastries',
  'Grill & BBQ Business',
  'Drinks & Juice',
  'Other Food Business',
] as const;

export const DELIVERY_AREAS: Array<{ value: DeliveryArea; label: string }> = [
  { value: 'ijebu-ode', label: 'Ijebu Ode' },
  { value: 'ijagun', label: 'Ijagun' },
];
