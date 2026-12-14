import type { VendorSection } from '../../types';
import { MenuPage } from '../menu/MenuPage';
import { OrdersPage } from '../orders/OrdersPage';
import { OverviewPage } from '../overview/OverviewPage';
import { PayoutsPage } from '../payouts/PayoutsPage';
import { ProfilePage } from '../profile/ProfilePage';
import { ReviewsPage } from '../reviews/ReviewsPage';
import { SettingsPage } from '../settings/SettingsPage';

export function VendorSectionView({ section }: { section: VendorSection }) {
  switch (section) {
    case 'orders':
      return <OrdersPage />;
    case 'menu':
      return <MenuPage />;
    case 'reviews':
      return <ReviewsPage />;
    case 'payouts':
      return <PayoutsPage />;
    case 'profile':
      return <ProfilePage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <OverviewPage />;
  }
}
