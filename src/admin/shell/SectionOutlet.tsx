import { WaitlistWorkspace } from '../components/WaitlistWorkspace';
import type { AdminSection } from '../sections';
import { ApplicationsSection } from '../sections/applications/ApplicationsSection';
import { CustomersSection } from '../sections/customers/CustomersSection';
import { OrdersSection } from '../sections/orders/OrdersSection';
import { OverviewSection } from '../sections/overview/OverviewSection';
import { PayoutsSection } from '../sections/payouts/PayoutsSection';
import { ReviewsSection } from '../sections/reviews/ReviewsSection';
import { SettingsSection } from '../sections/settings/SettingsSection';
import { SupportSection } from '../sections/support/SupportSection';
import { VendorsSection } from '../sections/vendors/VendorsSection';
import type { OverviewQuery } from './useOverviewQuery';

export function SectionOutlet({ section, overview }: { section: AdminSection; overview: OverviewQuery }) {
  if (section === 'waitlist' || section === 'newsletter') return <WaitlistWorkspace section={section} />;
  if (section === 'orders') return <OrdersSection />;
  if (section === 'vendors') return <VendorsSection />;
  if (section === 'applications') return <ApplicationsSection />;
  if (section === 'customers') return <CustomersSection />;
  if (section === 'support') return <SupportSection />;
  if (section === 'reviews') return <ReviewsSection />;
  if (section === 'payouts') return <PayoutsSection />;
  if (section === 'settings') return <SettingsSection />;
  return <OverviewSection overview={overview} />;
}
