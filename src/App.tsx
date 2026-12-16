import React from 'react';
import { useStore } from './lib/store';
import { SketchingIntro } from './components/intro/SketchingIntro';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Hero } from './components/marketplace/Hero';
import { CategoryFilter } from './components/marketplace/CategoryFilter';
import { EditorialFoodSpotlight } from './components/marketplace/EditorialFoodSpotlight';
import { MarketplaceEmptyState } from './components/marketplace/MarketplaceEmptyState';
import { AuthModal } from './components/marketplace/AuthModal';
import { CartDrawer } from './components/marketplace/CartDrawer';
import { OrderTrackerModal } from './components/marketplace/OrderTrackerModal';
import { CustomerAccountModal } from './components/marketplace/CustomerAccountModal';
import { StorefrontModal } from './components/marketplace/StorefrontModal';
import { HowItWorksModal } from './components/how/HowItWorksModal';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { VendorRecruitmentPage } from './components/vendor/VendorRecruitmentPage';
import { VendorWorkspace } from './components/vendor/VendorWorkspace';
import { AdminControlCenter } from './components/admin/AdminControlCenter';
import { WaitlistPage } from './components/marketplace/WaitlistPage';
import { AboutPage } from './components/marketplace/AboutPage';
import { LocalHubLandingPage } from './components/marketplace/LocalHubLandingPage';
import { VendorStorePage } from './components/marketplace/VendorStorePage';
import { NotFoundView } from './components/common/NotFoundView';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PwaProvider } from './lib/pwa';
import { InstallPwaPrompt } from './components/pwa/InstallPwaPrompt';
import { PwaUpdateBanner } from './components/pwa/PwaUpdateBanner';
import { MapPin, Clock, ArrowRight, Store } from 'lucide-react';
import { SERVICE_LOCATIONS } from './lib/constants';
import {
  discoverVendors,
  findVendorBySlug,
  getVendorMenuCategories,
  isVendorOrderable,
} from './lib/taxonomy';
import { applySeoHeadMetadata, resolveRouteSeoMetadata } from './lib/seo';
import { DishImage } from './components/common/DishImage';

export const AppContent: React.FC = () => {
  const {
    activeView,
    setActiveView,
    approvedVendors,
    menuItems,
    selectedLocation,
    selectedCategory,
    selectedCollection,
    searchQuery,
    fulfillmentFilter,
    openNowOnly,
    setSelectedVendorStorefront,
    activeStoreSlug,
    orders,
    setActiveOrderToTrack,
    setIsOrderTrackerOpen,
  } = useStore();

  // Filter approved, verified, activated vendors by selected location and active discovery filters
  const filteredVendors = discoverVendors({
    approvedVendors,
    menuItems,
    selectedLocation,
    selectedCategory,
    selectedCollection,
    searchQuery,
    fulfillmentFilter,
    openNowOnly,
  });

  const latestActiveOrder = orders.find(
    o => o.status !== 'completed' && o.status !== 'cancelled'
  );

  const activeStoreVendor =
    activeView === 'store-profile' && activeStoreSlug
      ? findVendorBySlug(approvedVendors, activeStoreSlug) || null
      : null;

  // Synchronize page title, meta description, canonical link, robots tag & JSON-LD per view
  React.useEffect(() => {
    const vendorMenu = activeStoreVendor
      ? menuItems.filter((m) => m.vendorId === activeStoreVendor.id)
      : [];
    const meta = resolveRouteSeoMetadata({
      activeView,
      activeVendor: activeStoreVendor,
      vendorMenu,
    });
    applySeoHeadMetadata(meta);
  }, [activeView, activeStoreVendor, menuItems]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--chop-bg)] text-[var(--chop-text-body)]">
      {/* Signature intro animation */}
      <SketchingIntro />

      {/* Primary application header */}
      <Header />

      {/* Live order notification bar */}
      {latestActiveOrder && (
        <div className="bg-[#141414] dark:bg-[var(--chop-surface)] text-white py-2 px-4 border-b border-[#C45B3A]">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#C45B3A] animate-ping shrink-0" />
              <span>
                Active Order <strong>#{latestActiveOrder.orderNumber}</strong> with {latestActiveOrder.vendorName}:{' '}
                <span className="capitalize text-[#C45B3A] font-semibold">
                  {latestActiveOrder.status.replace(/_/g, ' ')}
                </span>
              </span>
            </div>
            <button
              onClick={() => {
                setActiveOrderToTrack(latestActiveOrder);
                setIsOrderTrackerOpen(true);
              }}
              className="text-white underline hover:text-[#C45B3A] text-xs font-semibold"
            >
              Track Live →
            </button>
          </div>
        </div>
      )}

      {/* Main view router */}
      <main className="flex-1 pb-28 md:pb-0">

        {/* ── Marketplace View ── */}
        {activeView === 'marketplace' && (
          <ErrorBoundary
            sectionName="Marketplace"
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <>
              <Hero />
              <CategoryFilter />

              {/* Live vendor grid — only genuine approved vendors */}
              {filteredVendors.length > 0 && (
                <section className="py-12 bg-[var(--chop-card)] border-y border-[var(--chop-border)]">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-8">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#C45B3A]">
                            Live Kitchens
                          </span>
                          <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-0.5 rounded-full">
                            Verified
                          </span>
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--chop-text)]">
                          {`Available Kitchens in ${SERVICE_LOCATIONS[selectedLocation].name}`}
                        </h2>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredVendors.map(vendor => {
                        const vendorMenu = menuItems.filter(m => m.vendorId === vendor.id);
                        const orderable = isVendorOrderable(vendor, vendorMenu);
                        const servedCategories = getVendorMenuCategories(vendor.id, vendorMenu);

                        return (
                          <div
                            key={vendor.id}
                            className="rounded-3xl bg-[var(--chop-bg)] border border-[var(--chop-border)] overflow-hidden flex flex-col justify-between hover:border-[#C45B3A]/50 transition-all group"
                          >
                            <div>
                              {vendor.coverUrl && (
                                <div className="aspect-[16/9] w-full bg-[var(--chop-surface)] border-b border-[var(--chop-border)] overflow-hidden">
                                  <DishImage
                                    src={vendor.coverUrl}
                                    alt={`${vendor.businessName} storefront`}
                                    variant="card"
                                  />
                                </div>
                              )}
                              <div className="p-5">
                                <div className="flex justify-between items-start gap-2">
                                  <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]">
                                      {SERVICE_LOCATIONS[vendor.locationArea].name}
                                    </span>
                                    <h3 className="font-display font-bold text-lg text-[var(--chop-text)] mt-2 group-hover:text-[#C45B3A] transition-colors">
                                      {vendor.businessName}
                                    </h3>
                                  </div>
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                                      orderable
                                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                    }`}
                                  >
                                    {orderable
                                      ? 'Accepting Orders'
                                      : !vendor.isOpen
                                      ? 'Closed'
                                      : 'Taking a break'}
                                  </span>
                                </div>
                                <p className="text-xs text-[var(--chop-muted)] mt-2 line-clamp-2">{vendor.description}</p>
                                {servedCategories.length > 0 && (
                                  <p className="text-[11px] text-[var(--chop-muted)] mt-2">
                                    Menu: {servedCategories.map(c => c.name).join(' · ')}
                                  </p>
                                )}
                                <div className="flex items-center gap-3 mt-3 text-xs text-[var(--chop-muted)]">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-[#C45B3A]" />
                                    {vendor.landmark}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    {vendor.openingHours}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="px-5 pb-5 pt-4 border-t border-[var(--chop-border)] flex justify-between items-center">
                              <span className="text-xs font-semibold text-[var(--chop-text)]">
                                {vendor.pickupAvailable && vendor.deliveryAvailable
                                  ? 'Vendor Delivery & Pickup'
                                  : vendor.deliveryAvailable
                                  ? 'Vendor Delivery'
                                  : 'Customer Pickup'}
                              </span>
                              <button
                                onClick={() => setSelectedVendorStorefront(vendor)}
                                className="py-1.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-all flex items-center gap-1 focus:outline-none"
                              >
                                <span>{orderable ? 'View Menu' : 'View Store'}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* 6. Editorial Food Spotlight — Celebrating Nigerian & Ijebu Food Culture */}
              <EditorialFoodSpotlight />

              {/* 7. Marketplace Onboarding State (Shown only when zero verified vendors exist in hub) */}
              {filteredVendors.length === 0 && <MarketplaceEmptyState />}
            </>
          </ErrorBoundary>
        )}

        {/* ── Vendor Recruitment ── */}
        {activeView === 'for-vendors' && (
          <ErrorBoundary
            sectionName="Vendor Application"
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <VendorRecruitmentPage />
          </ErrorBoundary>
        )}

        {/* ── Vendor Workspace — only when approved vendors exist ── */}
        {activeView === 'vendor-workspace' && (
          <ErrorBoundary
            sectionName="Vendor Workspace"
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            {approvedVendors.length > 0 ? (
              <VendorWorkspace />
            ) : (
              <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-20 space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[var(--chop-surface)] flex items-center justify-center">
                  <Store className="w-6 h-6 text-[#C45B3A]" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[var(--chop-text)]">No approved vendor account</h2>
                  <p className="text-sm text-[var(--chop-muted)] mt-2 max-w-xs mx-auto">
                    You&apos;ll need an approved CHOP vendor profile to access the kitchen workspace.
                  </p>
                </div>
                <button
                  onClick={() => setActiveView('for-vendors')}
                  className="py-2.5 px-6 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold hover:opacity-90 transition-all focus:outline-none"
                >
                  Apply as a Vendor →
                </button>
              </div>
            )}
          </ErrorBoundary>
        )}

        {/* ── Launch Waitlist ── */}
        {activeView === 'waitlist' && (
          <ErrorBoundary
            sectionName="Launch Waitlist"
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <WaitlistPage />
          </ErrorBoundary>
        )}

        {/* ── Admin Control Centre ── */}
        {activeView === 'admin-control' && (
          <ErrorBoundary
            sectionName="Admin Control Centre"
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <AdminControlCenter />
          </ErrorBoundary>
        )}

        {/* ── About CHOP ── */}
        {activeView === 'about' && (
          <ErrorBoundary
            sectionName="About CHOP"
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <AboutPage />
          </ErrorBoundary>
        )}

        {/* ── Local Hub Landing Pages (/ijebu-ode & /ijagun) ── */}
        {(activeView === 'ijebu-ode' || activeView === 'ijagun') && (
          <ErrorBoundary
            sectionName={activeView === 'ijagun' ? 'Ijagun Food Discovery' : 'Ijebu Ode Food Discovery'}
            resetKey={activeView}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <LocalHubLandingPage hub={activeView} />
          </ErrorBoundary>
        )}

        {/* ── Crawlable Vendor Storefront Page (/store/:slug) ── */}
        {activeView === 'store-profile' && (
          <ErrorBoundary
            sectionName="Kitchen Storefront"
            resetKey={`${activeView}-${activeStoreSlug || 'none'}`}
            onReturnHome={() => setActiveView('marketplace')}
          >
            <VendorStorePage vendor={activeStoreVendor} />
          </ErrorBoundary>
        )}

        {/* ── Unknown Route Not Found ── */}
        {activeView === 'not-found' && <NotFoundView />}

      </main>

      {/* Footer */}
      <Footer />

      {/* Safe-Area-Aware Customer Mobile Bottom Navigation */}
      <MobileBottomNav />

      {/* Global modals & overlays */}
      <AuthModal />
      <CartDrawer />
      <OrderTrackerModal />
      <CustomerAccountModal />
      <StorefrontModal />
      <HowItWorksModal />
      <InstallPwaPrompt />
      <PwaUpdateBanner />
    </div>
  );
};

export default function App() {
  return (
    <PwaProvider>
      <AppContent />
    </PwaProvider>
  );
}
