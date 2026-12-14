import type { AdminOverview } from '../../model/overview';
import type { AdminSection } from '../../sections';
import { naira } from '../../utils/money';
import { plural } from '../../utils/format';

export interface AttentionItem {
  key: string;
  title: string;
  detail: string;
  section: AdminSection;
  params?: Record<string, string>;
}

export function attentionItems(overview: AdminOverview): AttentionItem[] {
  const items: AttentionItem[] = [];
  if (overview.activeOrders > 0) {
    items.push({
      key: 'orders',
      title: `${plural(overview.activeOrders, 'active order')}`,
      detail: 'Pending, accepted, ready or out for delivery.',
      section: 'orders',
      params: { status: 'active' },
    });
  }
  if (overview.openTickets > 0) {
    items.push({
      key: 'tickets',
      title: `${plural(overview.openTickets, 'open support ticket')}`,
      detail: 'Customers waiting on a reply.',
      section: 'support',
    });
  }
  if (overview.pendingApplications > 0) {
    items.push({
      key: 'applications',
      title: `${plural(overview.pendingApplications, 'vendor application')} to review`,
      detail: 'Approve and create vendor accounts from the waitlist.',
      section: 'waitlist',
    });
  }
  if (overview.pendingPayouts.count > 0) {
    items.push({
      key: 'payouts',
      title: `${plural(overview.pendingPayouts.count, 'payout')} to send`,
      detail: `${naira(overview.pendingPayouts.amount)} waiting to be transferred.`,
      section: 'payouts',
    });
  }
  const notLive = overview.vendors.total - overview.vendors.live;
  if (notLive > 0) {
    items.push({
      key: 'vendors',
      title: `${plural(notLive, 'vendor')} not live`,
      detail: 'Invite pending, unpublished or paused.',
      section: 'vendors',
    });
  }
  return items;
}
