import React from 'react';
import { Store, MapPin, ShieldCheck, ArrowRight, UserPlus, Sparkles, ChefHat } from 'lucide-react';
import { useStore } from '../../lib/store';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import {
  FOOD_DISCOVERY_SUGGESTIONS,
  getCategoryBySlug,
  getCollectionBySlug,
} from '../../lib/taxonomy';

export const MarketplaceEmptyState: React.FC = () => {
  const {
    selectedLocation,
    setActiveView,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    selectedCollection,
    currentUser,
    openSignUp,
    openCategoriesBrowser,
  } = useStore();

  const activeCategory = getCategoryBySlug(selectedCategory);
  const activeCollection = getCollectionBySlug(selectedCollection);
  const isFiltering = Boolean(searchQuery || activeCategory || activeCollection);

  const handlePrimaryCTA = () => {
    if (currentUser) {
      openCategoriesBrowser();
    } else {
      openSignUp();
    }
  };

  return (
    <section className="py-14 sm:py-20 bg-[var(--chop-bg)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Brand Ceramic Bowl Motif */}
        <div className="mx-auto w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-xs flex items-center justify-center mb-6 relative">
          <div className="absolute inset-0 rounded-3xl bg-[#C45B3A]/5 animate-pulse" />
          <svg viewBox="0 0 48 48" fill="none" className="w-10 h-10 sm:w-12 sm:h-12 relative z-10 text-[var(--chop-text)]">
            <path
              d="M10 24C10 32.8366 16.268 40 24 40C31.732 40 38 32.8366 38 24H10Z"
              stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            />
            <path d="M18 40L30 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M19 16C18 18 19 20 20 21" stroke="#C45B3A" strokeWidth="2" strokeLinecap="round" />
            <path d="M24 13C23 16 25 18 25.5 20.5" stroke="#C45B3A" strokeWidth="2" strokeLinecap="round" />
            <path d="M29 15C30 17 29 19 28 21" stroke="#C45B3A" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>

        {/* Location badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-semibold text-[#C45B3A] mb-4 shadow-xs">
          <MapPin className="w-3.5 h-3.5" />
          <span>{SERVICE_LOCATIONS[selectedLocation].name} &bull; Vendor Onboarding Open</span>
        </div>

        {/* Marketplace Identity & Honest Empty State */}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-[var(--chop-text)] tracking-tight leading-tight max-w-2xl mx-auto">
          Discover food. Explore kitchens. Find your next meal.
        </h2>

        <p className="mt-3.5 text-sm sm:text-base text-[var(--chop-muted)] max-w-xl mx-auto leading-relaxed">
          Approved restaurants, bukkas, grills, street-food spots, and home kitchens in {SERVICE_LOCATIONS[selectedLocation].name} publish their verified menus, real &#8358; prices, and pickup or vendor delivery options right here.
        </p>

        {/* Filter Feedback Notice if user searched or selected category/collection */}
        {isFiltering && (
          <div className="mt-5 inline-flex flex-col items-center gap-2 px-4 py-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-xs text-xs text-[var(--chop-text)] max-w-lg mx-auto">
            <p>
              Searching for{' '}
              <span className="font-bold text-[#C45B3A]">
                &ldquo;{searchQuery || activeCategory?.name || activeCollection?.title}&rdquo;
              </span>
              . Verified menus will appear here as approved kitchens join CHOP.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {FOOD_DISCOVERY_SUGGESTIONS.slice(0, 5).map((sug) => (
                <button
                  key={sug.id}
                  type="button"
                  onClick={() => setSearchQuery(sug.query)}
                  className="px-2.5 py-0.5 rounded-full bg-[var(--chop-surface)] text-[11px] text-[var(--chop-muted)] hover:text-[var(--chop-text)] transition-colors"
                >
                  {sug.label}
                </button>
              ))}
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-2.5 py-0.5 rounded-full border border-[var(--chop-border)] text-[11px] font-semibold text-[#C45B3A] hover:bg-[var(--chop-surface)]"
                >
                  Clear search
                </button>
              )}
            </div>
          </div>
        )}

        {/* Genuine Vendor Recruitment & Customer Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveView('for-vendors');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full sm:w-auto py-3.5 px-6 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 transition-all shadow-sm flex items-center justify-center gap-2 active:scale-95"
          >
            <ChefHat className="w-4 h-4 text-[#C45B3A]" />
            <span>Become a Founding Vendor</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!currentUser ? (
            <button
              type="button"
              onClick={() => openSignUp()}
              className="w-full sm:w-auto py-3.5 px-6 rounded-full bg-[var(--chop-card)] text-[var(--chop-text-body)] border border-[var(--chop-border)] text-xs sm:text-sm font-semibold hover:bg-[var(--chop-surface)] transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <UserPlus className="w-4 h-4 text-[var(--chop-muted)]" />
              <span>Create Customer Account</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePrimaryCTA}
              className="w-full sm:w-auto py-3.5 px-6 rounded-full bg-[var(--chop-card)] text-[var(--chop-text-body)] border border-[var(--chop-border)] text-xs sm:text-sm font-semibold hover:bg-[var(--chop-surface)] transition-all"
            >
              Explore Food Discovery
            </button>
          )}
        </div>

        {/* Service & Quality Pillars */}
        <div className="mt-12 pt-8 border-t border-[var(--chop-border)] max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-left">
          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]/80">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--chop-text)] mb-1">
              <ShieldCheck className="w-4 h-4 text-[#C45B3A]" />
              Verified Kitchens
            </div>
            <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
              Every food business is reviewed before its storefront goes live in Ijebu Ode and Ijagun.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]/80">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--chop-text)] mb-1">
              <MapPin className="w-4 h-4 text-[#C45B3A]" />
              Pickup &amp; Vendor Delivery
            </div>
            <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
              Order for direct customer pickup or vendor-arranged delivery where offered.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]/80">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--chop-text)] mb-1">
              <Sparkles className="w-4 h-4 text-[#C45B3A]" />
              Organised Local Menus
            </div>
            <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
              Clear ₦ pricing, portion details, and live dish availability straight from local kitchens.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
