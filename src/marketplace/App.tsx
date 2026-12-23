import React, { useEffect } from 'react';
import { useStore } from './lib/store';
import { SketchingIntro } from './components/intro/SketchingIntro';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Hero } from './components/marketplace/Hero';
import { CategoryFilter } from './components/marketplace/CategoryFilter';
import { EditorialFoodSpotlight } from './components/marketplace/EditorialFoodSpotlight';
import { KitchenGrid } from './components/marketplace/KitchenGrid';
import { AuthModal } from './components/auth/AuthModal';
import { CartDrawer } from './components/cart/CartDrawer';
import { OrderTrackerModal } from './components/marketplace/OrderTrackerModal';
import { StorefrontModal } from './components/storefront/StorefrontModal';
import { HowItWorksModal } from './components/how/HowItWorksModal';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { VendorRecruitmentPage } from './components/vendor/VendorRecruitmentPage';
import { WaitlistPage } from './components/marketplace/WaitlistPage';
import { NotFoundView } from './components/common/NotFoundView';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AnnouncementBanner } from './components/common/AnnouncementBanner';
import { ActiveOrderBar } from './components/common/ActiveOrderBar';
import { AccountPage } from './components/account/AccountPage';
import { OrderPage } from './pages/OrderPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';
import { useOnboardingPrompt } from './lib/store/useOnboardingPrompt';
import { AboutPage } from './components/marketplace/AboutPage';
import { LegalPage } from './pages/legal/LegalPage';
import { PRIVACY, TERMS } from './pages/legal/legalContent';

const NO_INDEX_VIEWS = new Set(['account', 'order', 'reset-password', 'verify-email', 'oauth', 'not-found']);

const MarketplaceHome: React.FC = () => (
  <>
    <Hero />
    <CategoryFilter />
    <KitchenGrid />
    <EditorialFoodSpotlight />
  </>
);

function useMissingStore(): boolean {
  const { route, approvedVendors, marketplaceLoading, marketplaceError } = useStore();
  return Boolean(route.storeSlug) && !marketplaceLoading && !marketplaceError && !approvedVendors.some((vendor) => vendor.slug === route.storeSlug);
}

function MainView() {
  const { activeView, route } = useStore();
  const missingStore = useMissingStore();

  if (missingStore) return <NotFoundView />;
  switch (activeView) {
    case 'for-vendors':
      return <VendorRecruitmentPage />;
    case 'waitlist':
      return <WaitlistPage />;
    case 'account':
      return <AccountPage />;
    case 'order':
      return route.orderId ? <OrderPage key={route.orderId} orderId={route.orderId} /> : <NotFoundView />;
    case 'reset-password':
      return <ResetPasswordPage />;
    case 'verify-email':
      return <VerifyEmailPage />;
    case 'oauth':
      return <OAuthCallbackPage />;
    case 'about':
      return <AboutPage />;
    case 'privacy':
      return <LegalPage document={PRIVACY} />;
    case 'terms':
      return <LegalPage document={TERMS} />;
    case 'not-found':
      return <NotFoundView />;
    default:
      return <MarketplaceHome />;
  }
}

export default function App() {
  const { activeView, setActiveView, route } = useStore();
  const missingStore = useMissingStore();
  useOnboardingPrompt();

  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    const hidden = NO_INDEX_VIEWS.has(activeView) || missingStore;
    robots?.setAttribute('content', hidden ? 'noindex, nofollow' : 'index, follow');
  }, [activeView, missingStore]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--chop-bg)] text-[var(--chop-text-body)] overflow-x-clip">
      {activeView === 'marketplace' && <SketchingIntro />}
      <AnnouncementBanner />
      <Header />
      <ActiveOrderBar />
      <main className="flex-1 pb-28 md:pb-0">
        <ErrorBoundary sectionName="CHOP" resetKey={route.canonicalPath} onReturnHome={() => setActiveView('marketplace')}>
          <MainView />
        </ErrorBoundary>
      </main>
      <Footer />
      <MobileBottomNav />
      <AuthModal />
      <CartDrawer />
      <OrderTrackerModal />
      <StorefrontModal />
      <HowItWorksModal />
    </div>
  );
}
