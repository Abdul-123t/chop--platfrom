import React from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import { useStore } from '../../lib/store';
import { usePwa } from '../../lib/pwa';

export const Footer: React.FC = () => {
  const {
    activeView,
    setActiveView,
    setVendorActiveTab,
    openCategoriesBrowser,
    setIsHowItWorksOpen,
    openAccountModal,
    openOrders,
    openSignIn,
    currentUser,
    approvedVendors,
    cart,
    orders,
    replayIntro,
  } = useStore();
  const { shouldShowInstallEntryPoint, openInstallPrompt } = usePwa();

  const showPreFooter =
    activeView !== 'admin-control' && activeView !== 'vendor-workspace';
  const showMobileDock = activeView !== 'admin-control';
  const hasMobileCartPill =
    showMobileDock &&
    activeView !== 'vendor-workspace' &&
    approvedVendors.length > 0 &&
    cart.length > 0;
  const footerBottomPadding = !showMobileDock
    ? 'pb-12'
    : hasMobileCartPill
    ? 'pb-[calc(10.75rem+env(safe-area-inset-bottom,0px))] md:pb-12'
    : 'pb-[calc(7.25rem+env(safe-area-inset-bottom,0px))] md:pb-12';

  // Strict context-aware vendor check: only true when signed in as an actual vendor account
  const isAuthenticatedVendor = React.useMemo(() => {
    if (!currentUser) return false;
    if (currentUser.role === 'vendor') return true;
    return approvedVendors.some((vendor) => {
      if (vendor.userId && vendor.userId === currentUser.id) return true;
      const emailMatch =
        Boolean(vendor.email && currentUser.email) &&
        vendor.email.toLowerCase() === currentUser.email.toLowerCase();
      const phoneMatch =
        Boolean(vendor.phone && currentUser.phone) &&
        vendor.phone.replace(/\s+/g, '') === currentUser.phone.replace(/\s+/g, '');
      return emailMatch || phoneMatch;
    });
  }, [currentUser, approvedVendors]);

  const scrollToMarketplaceDiscovery = () => {
    setActiveView('marketplace');
    window.setTimeout(() => {
      const target =
        document.getElementById('discovery-results') ||
        document.getElementById('food-categories') ||
        document.getElementById('chop-hero-search');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 70);
  };

  const navigateToVendorApplication = () => {
    setActiveView('for-vendors');
    window.setTimeout(() => {
      const formEl = document.getElementById('vendor-form');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 80);
  };

  const navigateToVendorWorkspace = () => {
    setVendorActiveTab('overview');
    setActiveView('vendor-workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVendorLogin = () => {
    if (!currentUser && approvedVendors.length === 0) {
      openSignIn();
      return;
    }
    navigateToVendorWorkspace();
  };

  const handleOrderHistory = () => {
    if (!currentUser) {
      const hasActiveGuestOrder = orders.some(
        (o) => o.status !== 'completed' && o.status !== 'cancelled'
      );
      if (!hasActiveGuestOrder) {
        openSignIn();
        return;
      }
    }
    openOrders();
  };

  const handleCoverageMap = () => {
    setActiveView('marketplace');
    window.setTimeout(() => {
      const hubsEl = document.getElementById('chop-coverage-hubs');
      if (hubsEl) {
        hubsEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 70);
  };

  const linkClass =
    'group inline-flex items-center gap-2 py-2 min-h-[40px] text-left text-sm sm:text-[13px] font-medium text-[#F7F6F2]/75 hover:text-white transition-colors focus:outline-none focus-visible:text-white focus-visible:underline focus-visible:decoration-[#C45B3A] focus-visible:underline-offset-4';

  const currentYear = new Date().getFullYear();

  return (
    <div className="w-full">
      {/* ── Pre-Footer Brand Call-to-Action ── */}
      {showPreFooter && (
        <section
          aria-labelledby="chop-prefooter-heading"
          className="bg-[var(--chop-card)] border-t border-[var(--chop-border)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 lg:gap-12">
              <div className="max-w-xl space-y-2.5">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#C45B3A]">
                  Good food, closer to you.
                </p>
                <h2
                  id="chop-prefooter-heading"
                  className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-black tracking-tight text-[var(--chop-text)] leading-[1.08]"
                >
                  Good food brings us closer.
                </h2>
                <p className="text-sm sm:text-base text-[var(--chop-muted)] leading-relaxed pt-0.5">
                  Find your next favourite meal with CHOP.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={scrollToMarketplaceDiscovery}
                  className="min-h-[48px] px-7 py-3 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 transition-opacity active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--chop-card)]"
                >
                  <span>Explore CHOP</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={navigateToVendorApplication}
                  className="min-h-[48px] px-6 py-3 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[var(--chop-surface)] transition-colors active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--chop-card)]"
                >
                  <span>Run a food business? Join CHOP.</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Main CHOP Footer ── */}
      <footer className={`bg-[var(--chop-footer-bg)] text-[var(--chop-footer-text)] pt-14 sm:pt-16 lg:pt-20 ${footerBottomPadding} border-t border-white/10`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Brand Introduction + Four Purposeful Navigation Groups */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 pb-12 sm:pb-14">

            {/* Brand Introduction */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <img
                  src="/chop-mark.svg"
                  alt=""
                  width={36}
                  height={36}
                  aria-hidden="true"
                  className="w-9 h-9 rounded-xl border border-white/10 shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-display text-2xl font-black tracking-tight text-white leading-none">
                    CHOP<span className="text-[#C45B3A]">.</span>
                  </span>
                  <span className="text-xs font-medium text-[#C45B3A] tracking-wide mt-1">
                    Good food, closer to you.
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 max-w-md">
                <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-white leading-[1.2]">
                  Your next favourite meal is closer than you think.
                </h3>
                <p className="text-sm text-[#F7F6F2]/75 leading-relaxed max-w-sm">
                  Discover the kitchens, everyday meals and flavours of Ijebu Ode and Ijagun.
                </p>
              </div>

              <p className="text-xs font-medium text-[#F7F6F2]/60 tracking-wide">
                Ijebu Ode &amp; Ijagun, Ogun State.
              </p>
            </div>

            {/* Four Navigation Groups */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-9 sm:gap-8 lg:pt-1">

              {/* DISCOVER */}
              <nav aria-label="Discover">
                <h4 className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#77736C] mb-3">
                  Discover
                </h4>
                <ul className="space-y-1">
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('marketplace');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={linkClass}
                    >
                      Explore Food
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openCategoriesBrowser()}
                      className={linkClass}
                    >
                      Food Categories
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsHowItWorksOpen(true)}
                      className={linkClass}
                    >
                      How CHOP Works
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveView('about');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={linkClass}
                    >
                      About CHOP
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleCoverageMap}
                      className={linkClass}
                    >
                      Coverage Map
                    </button>
                  </li>
                </ul>
              </nav>

              {/* FOR FOOD BUSINESSES (Smart Context-Aware Vendor Navigation) */}
              <nav aria-label="For Food Businesses">
                <h4 className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#77736C] mb-3">
                  For Food Businesses
                </h4>
                <ul className="space-y-1">
                  <li>
                    <button
                      type="button"
                      onClick={navigateToVendorApplication}
                      className="group inline-flex items-center gap-1.5 py-2 min-h-[40px] text-left text-sm sm:text-[13px] font-semibold text-[#C45B3A] hover:text-[#e0724f] transition-colors focus:outline-none focus-visible:underline focus-visible:decoration-white focus-visible:underline-offset-4"
                    >
                      <span>Become a Vendor</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>
                  </li>
                  {isAuthenticatedVendor ? (
                    <li>
                      <button
                        type="button"
                        onClick={navigateToVendorWorkspace}
                        className={linkClass}
                      >
                        Manage Your Kitchen
                      </button>
                    </li>
                  ) : (
                    <li>
                      <button
                        type="button"
                        onClick={handleVendorLogin}
                        className={linkClass}
                      >
                        Vendor Login
                      </button>
                    </li>
                  )}
                </ul>
              </nav>

              {/* SOCIAL */}
              <nav aria-label="Social">
                <h4 className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#77736C] mb-3">
                  Social
                </h4>
                <ul className="space-y-1">
                  <li>
                    <a
                      href="https://www.instagram.com/chop.ijebuhq/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Follow CHOP on Instagram (@chop.ijebuhq)"
                      className={linkClass}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-3.5 h-3.5 text-[#C45B3A] shrink-0"
                        aria-hidden="true"
                      >
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                      <span>Instagram</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.tiktok.com/@chopijebu.hq"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Follow CHOP on TikTok (@chopijebu.hq)"
                      className={linkClass}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-3.5 h-3.5 text-[#C45B3A] shrink-0"
                        aria-hidden="true"
                      >
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.18 8.18 0 0 0 4.77 1.52V6.84a4.83 4.83 0 0 1-1.01-.15z" />
                      </svg>
                      <span>TikTok</span>
                    </a>
                  </li>
                </ul>
              </nav>

              {/* YOUR CHOP */}
              <nav aria-label="Your CHOP">
                <h4 className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#77736C] mb-3">
                  Your CHOP
                </h4>
                <ul className="space-y-1">
                  <li>
                    <button
                      type="button"
                      onClick={() => openAccountModal('saved')}
                      className={linkClass}
                    >
                      Customer Account
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleOrderHistory}
                      className={linkClass}
                    >
                      Order History
                    </button>
                  </li>
                  {shouldShowInstallEntryPoint && (
                    <li>
                      <button
                        type="button"
                        onClick={openInstallPrompt}
                        className={linkClass}
                      >
                        <Download className="w-3.5 h-3.5 text-[#C45B3A] shrink-0" aria-hidden="true" />
                        <span>Install CHOP</span>
                      </button>
                    </li>
                  )}
                </ul>
              </nav>

            </div>
          </div>

          {/* Registered Nigerian Company Attribution */}
          <div
            aria-label="Registered Nigerian Company"
            className="border-t border-white/10 pt-7 pb-6 sm:pt-8 sm:pb-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 sm:gap-6"
          >
            <div className="space-y-1.5 max-w-xl">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#C45B3A]">
                REGISTERED NIGERIAN COMPANY
              </p>
              <p className="text-xs sm:text-[13px] font-medium text-[#F7F6F2]/85 leading-relaxed">
                CHOP is owned and operated by NAMACO TECHNOLOGY NIGERIA LIMITED.
              </p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-[auto_minmax(0,1fr)] gap-x-8 gap-y-3 text-xs text-[#F7F6F2]/70 max-w-3xl">
              <div className="min-w-0 shrink-0">
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#77736C]">
                  Registration
                </dt>
                <dd className="mt-0.5 font-medium text-[#F7F6F2]/90 whitespace-nowrap">
                  RC 10083204
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#77736C]">
                  Registered Office
                </dt>
                <dd className="mt-0.5 leading-relaxed break-words">
                  No. 3 Ogunlusi Street, off Namaco Junction, Old Ondo-Benin Road, Ijebu Ode, Ogun State, Nigeria.
                </dd>
              </div>
            </dl>
          </div>

          {/* Signature Footer Wordmark "CHOP" */}
          <div
            className="pt-4 pb-10 sm:pt-6 sm:pb-14 lg:pb-16 flex justify-center text-center select-none overflow-hidden"
            aria-hidden="true"
          >
            <span
              className="footer-chop-wordmark inline-block whitespace-nowrap py-2 sm:py-3"
              style={{
                fontFamily: "'Bowlby One', cursive, sans-serif",
                fontSize: 'clamp(4rem, 16vw, 13.5rem)',
                lineHeight: 1.08,
                letterSpacing: '0.02em',
              }}
            >
              <span
                style={{
                  color: '#E8693A',
                  paintOrder: 'stroke fill',
                  WebkitTextStroke: '2px #0B0B0B',
                  textShadow:
                    '-1px -1px 0 #F5F3EF, 1px -1px 0 #F5F3EF, -1px 1px 0 #F5F3EF, 1px 1px 0 #F5F3EF, -2px -2px 0 #F5F3EF, 2px -2px 0 #F5F3EF, -2px 2px 0 #F5F3EF, 2px 2px 0 #F5F3EF, 0 -2px 0 #F5F3EF, 0 2px 0 #F5F3EF, -2px 0 0 #F5F3EF, 2px 0 0 #F5F3EF',
                }}
              >
                C
              </span>
              <span
                style={{
                  color: '#F5F3EF',
                  paintOrder: 'stroke fill',
                  WebkitTextStroke: '2px #0B0B0B',
                  textShadow:
                    '-1px -1px 0 #F5F3EF, 1px -1px 0 #F5F3EF, -1px 1px 0 #F5F3EF, 1px 1px 0 #F5F3EF, -2px -2px 0 #F5F3EF, 2px -2px 0 #F5F3EF, -2px 2px 0 #F5F3EF, 2px 2px 0 #F5F3EF, 0 -2px 0 #F5F3EF, 0 2px 0 #F5F3EF, -2px 0 0 #F5F3EF, 2px 0 0 #F5F3EF',
                }}
              >
                HOP
              </span>
            </span>
          </div>

          {/* Closing Divider, Copyright & Community Signature */}
          <div className="pt-7 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#77736C]">
              <span>&copy; {currentYear} CHOP. All rights reserved.</span>
              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={() => {
                    replayIntro();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-white/50 hover:text-white transition-colors underline decoration-white/25 focus:outline-none focus-visible:text-white"
                >
                  Replay Intro
                </button>
              )}
            </div>

            <p className="font-display text-xs sm:text-[13px] font-semibold tracking-tight text-[#F7F6F2]/90">
              Built for Ijebu Ode &amp; Ijagun.
            </p>
          </div>

        </div>
      </footer>
    </div>
  );
};
