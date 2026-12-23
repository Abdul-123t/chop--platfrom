import {
  Banknote,
  ClipboardCheck,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  Receipt,
  Settings,
  Star,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ADMIN_PATH } from '../services/api/env';

export type AdminSection =
  | 'overview'
  | 'orders'
  | 'vendors'
  | 'applications'
  | 'customers'
  | 'support'
  | 'reviews'
  | 'payouts'
  | 'waitlist'
  | 'newsletter'
  | 'settings';

export interface AdminSectionItem {
  value: AdminSection;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_SECTIONS: AdminSectionItem[] = [
  { value: 'overview', label: 'Overview', icon: LayoutDashboard },
  { value: 'orders', label: 'Orders', icon: Receipt },
  { value: 'vendors', label: 'Vendors', icon: Store },
  { value: 'applications', label: 'Applications', icon: ClipboardCheck },
  { value: 'customers', label: 'Customers', icon: UserRound },
  { value: 'support', label: 'Support', icon: LifeBuoy },
  { value: 'reviews', label: 'Reviews', icon: Star },
  { value: 'payouts', label: 'Payouts', icon: Banknote },
  { value: 'waitlist', label: 'Waitlist', icon: Users },
  { value: 'newsletter', label: 'Newsletter', icon: Mail },
  { value: 'settings', label: 'Settings', icon: Settings },
];

const KNOWN = new Set<string>(ADMIN_SECTIONS.map((item) => item.value));

export function sectionFromPath(path: string): AdminSection {
  const rest = path.slice(ADMIN_PATH.length).split('/').filter(Boolean)[0] ?? '';
  return KNOWN.has(rest) ? (rest as AdminSection) : 'overview';
}

export function sectionHref(section: AdminSection, params: Record<string, string> = {}): string {
  const base = section === 'overview' ? ADMIN_PATH : `${ADMIN_PATH}/${section}`;
  const query = new URLSearchParams(params).toString();
  return query ? `${base}?${query}` : base;
}
