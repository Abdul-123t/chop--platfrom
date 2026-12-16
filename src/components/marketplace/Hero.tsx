import React, { useState } from 'react';
import { Search, MapPin, CheckCircle2, ArrowRight, Sparkles, Compass, Utensils } from 'lucide-react';
import { useStore } from '../../lib/store';
import { FOOD_DISCOVERY_SUGGESTIONS, SERVICE_LOCATIONS } from '../../lib/constants';
import { LocationArea } from '../../types';

export const Hero: React.FC = () => {
  const {
    selectedLocation,
    setSelectedLocation,
    searchQuery,
    setSearchQuery,
    setSelectedCategory,
    setSelectedCollection,
    openCategoriesBrowser,
    currentUser,
    openSignIn,
    setActiveView,
  } = useStore();

  const [showAllCravingsMobile, setShowAllCravingsMobile] = useState(false);

  const locationInfo = SERVICE_LOCATIONS[selectedLocation];
  const everydaySuggestions = FOOD_DISCOVERY_SUGGESTIONS.filter((s) => s.tier === 'everyday');
  const ijebuSuggestions = FOOD_DISCOVERY_SUGGESTIONS.filter((s) => s.tier === 'ijebu-classic');

  const scrollToDiscovery = () => {
    window.setTimeout(() => {
      const el =
        document.getElementById('discovery-results') ||
        document.getElementById('food-categories');
      el?.scrollIntoView({ behavior: 'smooth' });
    }, 45);
  };

  const handleExplore = () => {
    if (!searchQuery.trim()) {
      openCategoriesBrowser();
    } else {
      scrollToDiscovery();
    }
  };

  const handleSuggestionSearch = (query: string) => {
    setSelectedCategory(null);
    setSelectedCollection(null);
    setSearchQuery(query);
    scrollToDiscovery();
  };

  return (
    <section className="relative overflow-hidden pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20 border-b border-[var(--chop-border)]/80 bg-[var(--chop-bg)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Top Hub Quick Switcher (Mobile & Desktop) */}
        <div id="chop-coverage-hubs" className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-xs max-w-full overflow-x-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] px-2.5 shrink-0">
              Hub:
            </span>
            {(['ijebu-ode', 'ijagun'] as LocationArea[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setSelectedLocation(loc)}
                className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all shrink-0 active:scale-95 ${selectedLocation === loc
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] shadow-xs'
                  : 'text-[var(--chop-text-body)] hover:bg-[var(--chop-surface)]'
                  }`}
              >
                {loc === 'ijebu-ode' ? 'Ijebu Ode' : 'Ijagun'}
              </button>
            ))}
          </div>

          {!currentUser ? (
            <button
              type="button"
              onClick={() => openSignIn()}
              className="text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)] transition-colors py-1.5 px-3 rounded-full hover:bg-[var(--chop-card)]/80 shrink-0"
            >
              Sign In
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-[var(--chop-muted)] shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-medium text-[var(--chop-text)] hidden sm:inline">Signed in as</span>
              <span className="font-semibold text-[var(--chop-text)]">{currentUser.fullName.split(' ')[0]}</span>
            </div>
          )}
        </div>

        {/* Main Grid: Headline & Search (Left) + Editorial Food Showcase (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* ── LEFT: Headline & Core Actions ── */}
          <div className="lg:col-span-7 space-y-6">

            {/* Service Location Subheading Tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-semibold text-[#C45B3A] shadow-xs">
              <MapPin className="w-3.5 h-3.5 text-[#C45B3A]" />
              <span>{locationInfo.name} &bull; {locationInfo.badge}</span>
            </div>

            {/* Required Headline & Supporting Copy */}
            <div className="space-y-3 sm:space-y-4">
              <p className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#C45B3A]">
                Discover food. Explore kitchens. Find your next meal.
              </p>
              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[var(--chop-text)] leading-[1.08]">
                Discover and order food in{' '}
                <span className="text-[#C45B3A]">Ijebu Ode &amp; Ijagun.</span>
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-[var(--chop-muted)] max-w-xl font-normal leading-relaxed">
                CHOP is your local food discovery and ordering marketplace &mdash; explore approved kitchens, browse real menus, and order for yourself or someone in either community.
              </p>
            </div>

            {/* Responsive Search Input */}
            <div className="space-y-3.5 max-w-2xl">
              <div className="bg-[var(--chop-card)] p-2 rounded-2xl border border-[var(--chop-border)] shadow-xs">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="pl-2 sm:pl-3 shrink-0 text-[#C45B3A]">
                    <Search className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <input
                    id="chop-hero-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleExplore();
                    }}
                    placeholder="Search jollof rice, bread, meat pie, a meal or a kitchen..."
                    className="w-full bg-transparent text-sm text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none py-1.5"
                    aria-label="Search jollof rice, bread, meat pie, a meal or a kitchen"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[var(--chop-muted)] hover:text-[var(--chop-text)] px-2 py-1 shrink-0"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleExplore}
                    className="shrink-0 py-2 sm:py-2.5 px-4 sm:px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 transition-all shadow-xs active:scale-95"
                  >
                    Search
                  </button>
                </div>
              </div>

              {/* Food Discovery Suggestions — Everyday Nigerian food first + Traditional Ijebu Classics */}
              <div className="space-y-2 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-tight text-[var(--chop-text)]">
                    What are you craving?
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllCravingsMobile((prev) => !prev)}
                    className="sm:hidden text-[11px] font-semibold text-[#C45B3A] hover:underline"
                  >
                    {showAllCravingsMobile ? 'Compact view' : `View all (${FOOD_DISCOVERY_SUGGESTIONS.length})`}
                  </button>
                </div>

                {/* Everyday Nigerian Staples */}
                <div
                  className={`flex items-center gap-1.5 text-xs ${
                    showAllCravingsMobile
                      ? 'flex-wrap'
                      : 'overflow-x-auto no-scrollbar pb-1 sm:overflow-visible sm:pb-0 sm:flex-wrap'
                  }`}
                >
                  {everydaySuggestions.map((sug) => {
                    const isActive =
                      searchQuery.trim().toLowerCase() === sug.query.toLowerCase() ||
                      searchQuery.trim().toLowerCase() === sug.label.toLowerCase();
                    return (
                      <button
                        key={sug.id}
                        type="button"
                        onClick={() => handleSuggestionSearch(sug.query)}
                        className={`shrink-0 px-3 py-1.5 rounded-full border font-medium transition-all active:scale-95 ${
                          isActive
                            ? 'bg-[#C45B3A] text-white border-[#C45B3A] shadow-xs'
                            : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/60 hover:bg-[var(--chop-surface)]'
                        }`}
                      >
                        {sug.label}
                      </button>
                    );
                  })}
                </div>

                {/* Traditional Ijebu Favourites — Distinct, understated & always discoverable */}
                <div className="flex items-center gap-1.5 flex-wrap text-[11px] pt-0.5">
                  <span className="text-[var(--chop-muted)] font-semibold mr-1 shrink-0">
                    Ijebu classics:
                  </span>
                  {ijebuSuggestions.map((sug) => {
                    const isActive =
                      searchQuery.trim().toLowerCase() === sug.query.toLowerCase() ||
                      searchQuery.trim().toLowerCase() === sug.label.toLowerCase();
                    return (
                      <button
                        key={sug.id}
                        type="button"
                        onClick={() => handleSuggestionSearch(sug.query)}
                        className={`shrink-0 px-2.5 py-1 rounded-full border font-medium transition-all active:scale-95 ${
                          isActive
                            ? 'bg-[#C45B3A] text-white border-[#C45B3A]'
                            : 'bg-[var(--chop-surface)]/60 text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/60'
                        }`}
                      >
                        {sug.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action Row: Primary "Explore CHOP" + Subtle "Sign In" */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleExplore}
                className="py-3 px-6 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 transition-all shadow-sm flex items-center gap-2 active:scale-95"
              >
                <Compass className="w-4 h-4 text-[#C45B3A]" />
                <span>Explore CHOP</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {!currentUser && (
                <button
                  type="button"
                  onClick={() => openSignIn()}
                  className="py-3 px-5 rounded-full bg-[var(--chop-card)] text-[var(--chop-text-body)] border border-[var(--chop-border)] text-xs sm:text-sm font-semibold hover:bg-[var(--chop-surface)] transition-all active:scale-95"
                >
                  Sign In for Fast Orders
                </button>
              )}
            </div>

            {/* Trust Points */}
            <div className="pt-2 flex flex-wrap items-center gap-y-2 gap-x-5 text-xs text-[var(--chop-muted)]">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#C45B3A] shrink-0" />
                <span>No registration required to browse</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#C45B3A] shrink-0" />
                <span>Transparent ₦ prices</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#C45B3A] shrink-0" />
                <span>Zero fake vendor listings</span>
              </div>
            </div>

          </div>

          {/* ── RIGHT: Editorial Nigerian Food Imagery & Culture Showcase ── */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-xs p-5 sm:p-6 space-y-4">

              {/* Editorial Badge Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[var(--chop-border)]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C45B3A]" />
                  <span className="font-display font-bold text-xs uppercase tracking-wider text-[var(--chop-text)]">
                    Editorial Food Spotlight
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-[var(--chop-muted)] bg-[var(--chop-bg)] px-2 py-0.5 rounded-full border border-[var(--chop-border)]">
                  Ijebu Food Culture
                </span>
              </div>

              {/* Editorial Vignettes (Treating food imagery as cultural editorial content, not fake vendor stock) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                {/* Vignette 1: Party Jollof & Asun */}
                <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]">
                      Celebrated
                    </span>
                    <span className="text-[11px] font-bold text-[#C45B3A]">Ijebu Ode</span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">
                    Smoky Party Jollof &amp; Asun
                  </h3>
                  <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
                    Slow-cooked firewood jollof with spicy peppered goat meat cut fresh.
                  </p>
                </div>

                {/* Vignette 2: Pounded Yam & Egusi */}
                <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]">
                      Comfort Classic
                    </span>
                    <span className="text-[11px] font-bold text-[#C45B3A]">Ijebu Ode</span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">
                    Pounded Yam &amp; Egusi
                  </h3>
                  <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
                    Velvety swallow with rich melon-seed soup, stockfish and assorted cuts.
                  </p>
                </div>

                {/* Vignette 3: Student Shawarma */}
                <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]">
                      Street Food
                    </span>
                    <span className="text-[11px] font-bold text-[#C45B3A]">Ijagun</span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">
                    Double Sausage Shawarma
                  </h3>
                  <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
                    Toasted flatbread wrap with grilled chicken and spicy cream dressing.
                  </p>
                </div>

                {/* Vignette 4: Peppered Grills & Suya */}
                <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]">
                      Evening Grill
                    </span>
                    <span className="text-[11px] font-bold text-[#C45B3A]">Ijebu Ode</span>
                  </div>
                  <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">
                    Charcoal Grilled Fish &amp; Yam
                  </h3>
                  <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
                    Tender catfish seasoned with yaji pepper and golden fried dundun slices.
                  </p>
                </div>

              </div>

              {/* Clear Honest Disclosure + Crawlable Hub Links */}
              <div className="pt-2 border-t border-[var(--chop-border)]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--chop-muted)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span>Areas:</span>
                  <a
                    href="/ijebu-ode"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedLocation('ijebu-ode');
                      setActiveView('ijebu-ode');
                    }}
                    className="font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-2"
                  >
                    Ijebu Ode
                  </a>
                  <span>&bull;</span>
                  <a
                    href="/ijagun"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedLocation('ijagun');
                      setActiveView('ijagun');
                    }}
                    className="font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-2"
                  >
                    Ijagun (TASUED)
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleExplore}
                  className="font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] transition-colors"
                >
                  View Categories &rarr;
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
