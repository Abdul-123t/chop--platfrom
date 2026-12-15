import { lazy, Suspense, type ReactNode } from 'react';
import { useLocation } from './router/navigation';
import { ADMIN_PATH, UNSUBSCRIBE_PATH, VENDOR_PATH, WAITLIST_PATH } from './services/api/env';

const MarketplaceRoot = lazy(() => import('./marketplace/MarketplaceRoot'));
const WaitlistSite = lazy(() => import('./App'));
const AdminApp = lazy(() => import('./admin/AdminApp'));
const VendorApp = lazy(() => import('./vendor/VendorApp'));
const UnsubscribePage = lazy(() => import('./pages/UnsubscribePage'));

function within(path: string, base: string): boolean {
  return path === base || path.startsWith(`${base}/`);
}

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={null}>{children}</Suspense>;
}

export function Root() {
  const { path } = useLocation();

  if (within(path, ADMIN_PATH)) {
    return (
      <Lazy>
        <AdminApp />
      </Lazy>
    );
  }

  if (within(path, VENDOR_PATH)) {
    return (
      <Lazy>
        <VendorApp />
      </Lazy>
    );
  }

  if (path === UNSUBSCRIBE_PATH) {
    return (
      <Lazy>
        <UnsubscribePage />
      </Lazy>
    );
  }

  if (path === WAITLIST_PATH) {
    return (
      <Lazy>
        <WaitlistSite />
      </Lazy>
    );
  }

  return (
    <Lazy>
      <MarketplaceRoot />
    </Lazy>
  );
}
