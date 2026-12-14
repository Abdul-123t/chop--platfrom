export type LiveTopic =
  | 'overview'
  | 'orders'
  | 'vendors'
  | 'customers'
  | 'tickets'
  | 'reviews'
  | 'payouts'
  | 'settings'
  | 'waitlist'
  | 'newsletter';

export type TopicVersions = Record<LiveTopic, number>;

export const INITIAL_VERSIONS: TopicVersions = {
  overview: 0,
  orders: 0,
  vendors: 0,
  customers: 0,
  tickets: 0,
  reviews: 0,
  payouts: 0,
  settings: 0,
  waitlist: 0,
  newsletter: 0,
};

const EVENT_TOPICS: Record<string, LiveTopic[]> = {
  'orders.changed': ['orders', 'overview', 'vendors', 'customers', 'payouts'],
  'order.created': ['orders', 'overview', 'vendors', 'customers'],
  'order.updated': ['orders', 'overview', 'vendors', 'customers', 'payouts'],
  'tickets.changed': ['tickets', 'overview'],
  'reviews.changed': ['reviews', 'vendors'],
  'payouts.changed': ['payouts', 'overview'],
  'customers.changed': ['customers', 'overview'],
  'vendors.changed': ['vendors', 'overview', 'waitlist'],
  'vendor.updated': ['vendors', 'overview', 'waitlist'],
  'settings.updated': ['settings'],
  'entry.created': ['waitlist', 'overview'],
  'entry.updated': ['waitlist', 'overview'],
  'entry.deleted': ['waitlist', 'overview'],
  'preferences.updated': ['waitlist'],
  'newsletter.sent': ['newsletter'],
};

export function topicsFor(type: string): LiveTopic[] {
  return EVENT_TOPICS[type] ?? [];
}
