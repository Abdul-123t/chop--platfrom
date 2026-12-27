import React from 'react';
import { useStore } from './lib/store';
import { SketchingIntro } from './components/intro/SketchingIntro';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Hero } from './components/marketplace/Hero';
import { CategoryFilter } from './components/marketplace/CategoryFilter';
import { KitchenGrid } from './components/marketplace/KitchenGrid';
import { AboutEntitySection } from './components/marketplace/AboutEntitySection';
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
import { LocalHubLandingPage } from './components/hub/LocalHubLandingPage';
import { useRouteSeo } from './lib/seo/useRouteSeo';
import { PwaProvider } from './lib/pwa/PwaProvider';
import { InstallPwaPrompt } from './components/pwa/InstallPwaPrompt';
import { PwaUpdateBanner } from './components/pwa/PwaUpdateBanner';

const MarketplaceHome: React.FC = () => (
  <>
    <Hero />
    <CategoryFilter />
    <KitchenGrid />
    <AboutEntitySection />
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
    case 'ijebu-ode':
    case 'ijagun':
      return <LocalHubLandingPage key={activeView} hub={activeView} />;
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

function AppShell() {
  const { activeView, setActiveView, route } = useStore();
  const missingStore = useMissingStore();
  useOnboardingPrompt();
  useRouteSeo(missingStore);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--chop-bg)] text-[var(--chop-text-body)] overflow-x-clip">
      {activeView === 'marketplace' && <SketchingIntro />}
      <AnnouncementBanner />
      <Header />
      <ActiveOrderBar />
      <main className="flex-1">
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
      <InstallPwaPrompt />
      <PwaUpdateBanner />
    </div>
  );
}

export default function App() {
  return (
    <PwaProvider>
      <AppShell />
    </PwaProvider>
  );
}
