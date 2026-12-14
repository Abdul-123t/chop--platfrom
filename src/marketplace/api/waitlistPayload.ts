import type { WaitlistEntry } from '../types';

const CRAVINGS: Array<[RegExp, string]> = [
  [/breakfast|akara|pap|bread and egg/i, 'Breakfast'],
  [/shawarma/i, 'Shawarma'],
  [/pizza/i, 'Pizza'],
  [/small chops|puff|samosa/i, 'Small chops'],
  [/drink|zobo|smoothie|juice|chapman/i, 'Drinks'],
  [/cake|bread|pastr|bak|doughnut|meat pie/i, 'Bakery'],
  [/snack|chin|plantain chips/i, 'Snacks'],
  [/rice|swallow|soup|amala|eba|ofada|jollof/i, 'Lunch'],
  [/suya|asun|grill|bbq|fish/i, 'Dinner'],
];

function cravingsFor(wishlist: string | undefined): string[] {
  if (!wishlist) return [];
  const found = new Set<string>();
  for (const item of wishlist.split(',')) {
    const match = CRAVINGS.find(([pattern]) => pattern.test(item));
    if (match) found.add(match[1]);
  }
  return [...found];
}

export function toCustomerWaitlist(entry: WaitlistEntry): Record<string, unknown> {
  return {
    type: 'customer',
    fullName: entry.fullName,
    whatsapp: entry.phone,
    email: entry.email,
    area: entry.locationArea === 'ijagun' ? 'Ijagun (TASUED)' : 'Ijebu Ode',
    contactConsent: true,
    website: '',
    student: '',
    searches: cravingsFor(entry.favouriteFoodWishlist),
  };
}
