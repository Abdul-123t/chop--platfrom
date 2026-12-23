import type { Subscriber } from '../../types';

export type ApplicationFilter = 'review' | 'approved' | 'rejected' | 'all';

export const APPLICATION_FILTERS: Array<{ value: ApplicationFilter; label: string }> = [
  { value: 'review', label: 'To review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
];

export function matchesFilter(entry: Subscriber, filter: ApplicationFilter): boolean {
  if (filter === 'review') return entry.status === 'PENDING_REVIEW' || entry.status === 'REGISTERED';
  if (filter === 'approved') return entry.status === 'APPROVED';
  if (filter === 'rejected') return entry.status === 'REJECTED';
  return true;
}

export function matchesQuery(entry: Subscriber, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [entry.businessName, entry.name, entry.email, entry.whatsapp, entry.area, entry.vendor?.category ?? '']
    .join(' ')
    .toLowerCase()
    .includes(needle);
}

export function accountLabel(entry: Subscriber): { label: string; tone: 'green' | 'orange' | 'neutral' | 'red' } {
  const account = entry.account;
  if (!account) return entry.status === 'APPROVED' ? { label: 'No account yet', tone: 'orange' } : { label: 'No account', tone: 'neutral' };
  if (account.suspended) return { label: 'Paused', tone: 'red' };
  if (account.published) return { label: 'Live', tone: 'green' };
  return account.activated ? { label: 'Setting up', tone: 'orange' } : { label: 'Invite sent', tone: 'orange' };
}
