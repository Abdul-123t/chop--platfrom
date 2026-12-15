import type { TicketStatus } from '../../model/support';

type Tone = 'orange' | 'green' | 'neutral' | 'red';

export const TICKET_STATUS: Record<TicketStatus, { label: string; tone: Tone }> = {
  OPEN: { label: 'Open', tone: 'red' },
  IN_PROGRESS: { label: 'In progress', tone: 'orange' },
  RESOLVED: { label: 'Resolved', tone: 'green' },
  CLOSED: { label: 'Closed', tone: 'neutral' },
};

export const TICKET_STATUSES = Object.keys(TICKET_STATUS) as TicketStatus[];

const CATEGORY_LABELS: Record<string, string> = {
  order_issue: 'Order issue',
  missing_item: 'Missing item',
  late_delivery: 'Late delivery',
  quality: 'Food quality',
  payment: 'Payment',
  account: 'Account',
  vendor: 'Vendor',
  other: 'Other',
};

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category.replace(/_/g, ' ');
}
