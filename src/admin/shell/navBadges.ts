import type { AdminOverview } from '../model/overview';
import type { AdminSection } from '../sections';

export type NavBadges = Partial<Record<AdminSection, number>>;

export function navBadges(overview: AdminOverview | null): NavBadges {
  if (!overview) return {};
  return {
    orders: overview.activeOrders,
    support: overview.openTickets,
    payouts: overview.pendingPayouts.count,
    applications: overview.pendingApplications,
  };
}
