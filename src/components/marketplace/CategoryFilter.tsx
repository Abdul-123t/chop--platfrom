import React from 'react';
import {
  UtensilsCrossed,
  Utensils,
  Flame,
  Soup,
  Sparkles,
  FlameKindling,
  Sandwich,
  Coffee,
  Cookie,
  GlassWater,
  Users,
  Salad,
  ArrowRight,
  Store,
  MapPin,
  Clock,
  X,
  Search,
} from 'lucide-react';
import { LocationArea } from '../../types';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import {
  discoverMenuItems,
  discoverVendors,
  getActiveCategories,
  getActiveCollections,
  getCategoryBySlug,
  getCollectionBySlug,
  getDiscoverySuggestionMatch,
  getPopulatedCategories,
  getVendorMenuCategories,
  isVendorOrderable,
} from '../../lib/taxonomy';
import { useStore } from '../../lib/store';
import { DishImage } from '../common/DishImage';

const iconMap: Record<string, React.ReactNode> = {
  UtensilsCrossed: <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />,
  Utensils: <Utensils className="w-4 h-4" aria-hidden="true" />,
  Flame: <Flame className="w-4 h-4" aria-hidden="true" />,
  Soup: <Soup className="w-4 h-4" aria-hidden="true" />,
  Sparkles: <Sparkles className="w-4 h-4" aria-hidden="true" />,
  FlameKindling: <FlameKindling className="w-4 h-4" aria-hidden="true" />,
  Sandwich: <Sandwich className="w-4 h-4" aria-hidden="true" />,
  Coffee: <Coffee className="w-4 h-4" aria-hidden="true" />,
  Cookie: <Cookie className="w-4 h-4" aria-hidden="true" />,
  GlassWater: <GlassWater className="w-4 h-4" aria-hidden="true" />,
  Users: <Users className="w-4 h-4" aria-hidden="true" />,
  Salad: <Salad className="w-4 h-4" aria-hidden="true" />,
};

export const CategoryFilter: React.FC = () => {
  const {
    selectedLocation,
    setSelectedLocation,
    selectedCategory,
    setSelectedCategory,
    selectedCollection,
    setSelectedCollection,
    searchQuery,
    setSearchQuery,
    fulfillmentFilter,
    setFulfillmentFilter,
    openNowOnly,
    setOpenNowOnly,
    approvedVendors,
    menuItems,
    isCategoryBrowserOpen,
    setIsCategoryBrowserOpen,
    setSelectedVendorStorefront,
    setActiveView,
  } = useStore();

  // Strictly display ONLY categories containing real, approved, published, available items
  const populatedCategories = getPopulatedCategories(
    approvedVendors,
    menuItems,
    selectedLocation
  );

  const activeCollections = getActiveCollections().filter((col) => {
    const colItems = discoverMenuItems({
      approvedVendors,
      menuItems,
      selectedLocation,
      selectedCollection: col.slug,
      fulfillmentFilter,
      openNowOnly,
    });
    return colItems.length > 0;
  });

  const activeCategoryObj = getCategoryBySlug(selectedCategory);
  const activeCollectionObj = getCollectionBySlug(selectedCollection);

  const hasActiveFilter = Boolean(
    selectedCategory ||
    selectedCollection ||
    searchQuery.trim() ||
    fulfillmentFilter !== 'all' ||
    openNowOnly
  );

  const discoveredItems = hasActiveFilter
    ? discoverMenuItems({
      approvedVendors,
      menuItems,
      selectedLocation,
      selectedCategory,
      selectedCollection,
      searchQuery,
      fulfillmentFilter,
      openNowOnly,
    })
    : [];

  const discoveredVendors = hasActiveFilter
    ? discoverVendors({
      approvedVendors,
      menuItems,
      selectedLocation,
      selectedCategory,
      selectedCollection,
      searchQuery,
      fulfillmentFilter,
      openNowOnly,
    })
    : [];

  const handleClearFilters = () => {
    setSelectedCategory(null);
    setSelectedCollection(null);
    setSearchQuery('');
    setFulfillmentFilter('all');
    setOpenNowOnly(false);
  };

  // When zero categories are populated and user has not searched/deep-linked a filter or opened Categories,
  // avoid showing 11 empty categories prominently in live discovery.
  if (populatedCategories.length === 0 && !hasActiveFilter && !isCategoryBrowserOpen) {
    return null;
  }

  const allOfficialCategories = getActiveCategories();

  return (
    <section
      id="food-categories"
      className="py-10 sm:py-14 bg-[var(--chop-bg)]"
      aria-label="Food & Vendor Discovery"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Responsive 2-column Desktop Discovery Shell (Sidebar + Results) */}
        <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start space-y-6 lg:space-y-0">

          {/* Desktop Discovery Filter Rail */}
          <aside
            className="hidden lg:flex lg:flex-col lg:col-span-3 lg:sticky lg:top-24 bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-5 space-y-5 shadow-2xs"
            aria-label="Discovery filters"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#C45B3A]">
                Refine Discovery
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="text-[11px] font-semibold text-[var(--chop-muted)] hover:text-[#C45B3A]"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Persistent Discovery Search */}
            <div>
              <label htmlFor="desktop-discovery-search" className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1.5">
                Search meals or kitchens
              </label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--chop-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="desktop-discovery-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jollof, bread, meat pie..."
                  className="w-full pl-8 pr-7 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Service Hub Switcher */}
            <div>
              <span className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1.5">
                Service Location
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)]">
                {(['ijebu-ode', 'ijagun'] as LocationArea[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setSelectedLocation(loc)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${selectedLocation === loc
                      ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                      : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                      }`}
                  >
                    {SERVICE_LOCATIONS[loc].name}
                  </button>
                ))}
              </div>
            </div>

            {/* Fulfilment Mode */}
            <div>
              <span className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1.5">
                Fulfilment
              </span>
              <div className="space-y-1">
                {([
                  { id: 'all', label: 'All Kitchens' },
                  { id: 'delivery', label: 'Vendor Delivery' },
                  { id: 'pickup', label: 'Customer Pickup' },
                ] as const).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFulfillmentFilter(chip.id)}
                    aria-pressed={fulfillmentFilter === chip.id}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${fulfillmentFilter === chip.id
                      ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                      : 'text-[var(--chop-text-body)] hover:bg-[var(--chop-bg)]'
                      }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Kitchen Availability */}
            <div className="pt-2 border-t border-[var(--chop-border)]">
              <button
                type="button"
                onClick={() => setOpenNowOnly(!openNowOnly)}
                aria-pressed={openNowOnly}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${openNowOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/50'
                  }`}
              >
                <span>Open Now Only</span>
                <span className="text-[10px] font-bold uppercase">
                  {openNowOnly ? 'On' : 'Off'}
                </span>
              </button>
            </div>

            {/* Populated Category Quick Navigation */}
            {populatedCategories.length > 0 && (
              <div className="pt-2 border-t border-[var(--chop-border)] space-y-1.5">
                <span className="block text-[11px] font-semibold text-[var(--chop-muted)]">
                  Categories in {SERVICE_LOCATIONS[selectedLocation].name}
                </span>
                <div className="space-y-1">
                  {populatedCategories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(selectedCategory === cat.slug ? null : cat.slug)}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-medium transition-colors truncate ${selectedCategory === cat.slug
                        ? 'bg-[#C45B3A]/15 text-[#C45B3A] font-semibold'
                        : 'text-[var(--chop-text-body)] hover:bg-[var(--chop-bg)]'
                        }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* Main Discovery Results & Categories Column */}
          <div className="lg:col-span-9 space-y-8 min-w-0">

            {/* Mobile & Tablet Quick Fulfillment Chips */}
            <div className="flex flex-wrap items-center gap-2 lg:hidden">
              {([
                { id: 'all', label: 'All Kitchens' },
                { id: 'delivery', label: 'Vendor Delivery' },
                { id: 'pickup', label: 'Customer Pickup' },
              ] as const).map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFulfillmentFilter(chip.id)}
                  aria-pressed={fulfillmentFilter === chip.id}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${fulfillmentFilter === chip.id
                    ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                    : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
                    }`}
                >
                  {chip.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOpenNowOnly(!openNowOnly)}
                aria-pressed={openNowOnly}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${openNowOnly
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
                  }`}
              >
                Open Now
              </button>
            </div>

            {/* ── Pre-launch Official Category Directory (when customer explicitly opens Categories) ── */}
            {populatedCategories.length === 0 && isCategoryBrowserOpen && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#C45B3A] block mb-1.5">
                      CHOP Food Categories
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--chop-text)]">
                      Explore Food Categories
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--chop-muted)] mt-1 max-w-xl leading-relaxed">
                      Browse categories for Ijebu Ode and Ijagun. No menus available in this category yet until approved food businesses publish their dishes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCategoryBrowserOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)] self-start sm:self-auto"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Collapse Directory</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allOfficialCategories.map((cat) => {
                    const isSelected = selectedCategory === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(isSelected ? null : cat.slug)}
                        aria-pressed={isSelected}
                        className={`text-left p-4 rounded-2xl border transition-colors flex flex-col justify-between gap-2 ${isSelected
                          ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                          : 'bg-[var(--chop-card)] border-[var(--chop-border)] text-[var(--chop-text-body)] hover:border-[#C45B3A]/50'
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 font-display font-bold text-sm">
                            <span className={isSelected ? 'text-[#C45B3A]' : 'text-[#C45B3A]'}>
                              {iconMap[cat.iconName]}
                            </span>
                            {cat.name}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" aria-hidden="true" />
                        </div>
                        <p className={`text-[11px] leading-snug ${isSelected ? 'opacity-80' : 'text-[var(--chop-muted)]'}`}>
                          {cat.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── Populated Categories (Only shown when real approved menu items exist) ── */}
            {populatedCategories.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#C45B3A] block mb-1.5">
                      Food Categories
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--chop-text)]">
                      Explore Food Categories
                    </h2>
                    <p className="text-xs sm:text-sm text-[var(--chop-muted)] mt-1 max-w-xl leading-relaxed">
                      Browse categories with active dishes in {SERVICE_LOCATIONS[selectedLocation].name}.
                    </p>
                  </div>

                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] self-start sm:self-auto bg-[var(--chop-card)] px-3.5 py-2 rounded-full border border-[var(--chop-border)] transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
                    >
                      <X className="w-3.5 h-3.5 text-[#C45B3A]" aria-hidden="true" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>

                <div
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5"
                  role="list"
                  aria-label="Available food categories"
                >
                  {populatedCategories.map((cat) => {
                    const isSelected = selectedCategory === cat.slug;
                    const orderLabel = String(cat.displayOrder).padStart(2, '0');

                    return (
                      <div key={cat.id} role="listitem">
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(isSelected ? null : cat.slug)}
                          aria-pressed={isSelected}
                          className={`w-full h-full group text-left rounded-2xl border overflow-hidden transition-colors duration-200 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${isSelected
                            ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                            : 'bg-[var(--chop-card)] hover:bg-[var(--chop-surface)] border-[var(--chop-border)] text-[var(--chop-text-body)] hover:border-[#C45B3A]/40'
                            }`}
                        >
                          <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--chop-surface)] border-b border-[var(--chop-border)]/70 relative shrink-0">
                            <DishImage
                              src={cat.imageUrl}
                              alt={cat.imageAlt}
                              label={cat.name}
                              subtitle=""
                              placeholderIcon={iconMap[cat.iconName]}
                              variant="card"
                              className={
                                cat.imageUrl
                                  ? 'group-hover:scale-[1.03] transition-transform duration-500 ease-out'
                                  : ''
                              }
                            />
                          </div>

                          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between w-full">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span
                                  className={`text-[10px] font-bold tracking-widest uppercase ${isSelected ? 'text-[#C45B3A]' : 'text-[var(--chop-muted)]'
                                    }`}
                                >
                                  {orderLabel}
                                </span>
                                <ArrowRight
                                  className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${isSelected ? 'text-[#C45B3A]' : 'text-[var(--chop-muted)]'
                                    }`}
                                  aria-hidden="true"
                                />
                              </div>

                              <h3 className="font-display font-bold text-base leading-snug">
                                {cat.name}
                              </h3>

                              <p
                                className={`text-xs mt-1.5 leading-relaxed ${isSelected ? 'opacity-80' : 'text-[var(--chop-muted)]'
                                  }`}
                              >
                                {cat.tagline}
                              </p>
                            </div>

                            <p
                              className={`text-[11px] pt-3 mt-3 border-t leading-relaxed ${isSelected
                                ? 'border-current/15 opacity-75'
                                : 'border-[var(--chop-border)] text-[var(--chop-muted)]'
                                }`}
                            >
                              <span className="font-semibold">Examples:</span>{' '}
                              {cat.popularItems.join(', ')}
                            </p>
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── Populated Collections (Only shown when real qualifying bundle items exist) ── */}
            {activeCollections.length > 0 && (
              <div className="pt-6 border-t border-[var(--chop-border)]">
                <div className="mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A] block">
                    Curated Collections
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-[var(--chop-text)] mt-0.5">
                    Group &amp; Sharing Bundles
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeCollections.map((collection) => {
                    const isColSelected = selectedCollection === collection.slug;

                    return (
                      <div
                        key={collection.id}
                        className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${isColSelected
                          ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                          : 'bg-[var(--chop-card)] border-[var(--chop-border)] text-[var(--chop-text-body)]'
                          }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-[#C45B3A] shrink-0" aria-hidden="true" />
                            <h4 className="font-display font-bold text-base">
                              {collection.title}
                            </h4>
                          </div>
                          <p className={`text-xs ${isColSelected ? 'opacity-80' : 'text-[var(--chop-muted)]'}`}>
                            {collection.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCollection(isColSelected ? null : collection.slug)
                          }
                          aria-pressed={isColSelected}
                          className={`shrink-0 py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors ${isColSelected
                            ? 'bg-[var(--chop-card)] text-[var(--chop-text)]'
                            : 'bg-[var(--chop-bg)] text-[var(--chop-text)] border border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
                            }`}
                        >
                          {isColSelected ? 'Showing Collection' : 'View Bundles'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── Search & Filter Results (Clearly distinguishing Food Items vs Vendors) ── */}
            {hasActiveFilter && (
              <div id="discovery-results" aria-live="polite" className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--chop-border)]">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A] block">
                      Discovery Results &bull; {SERVICE_LOCATIONS[selectedLocation].name}
                    </span>
                    <h3 className="font-display font-extrabold text-xl text-[var(--chop-text)]">
                      {activeCategoryObj?.name ||
                        activeCollectionObj?.title ||
                        (searchQuery.trim()
                          ? `Search: "${searchQuery}"`
                          : fulfillmentFilter === 'delivery'
                            ? 'Vendor Delivery Kitchens'
                            : fulfillmentFilter === 'pickup'
                              ? 'Customer Pickup Kitchens'
                              : 'Open Now Kitchens')}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] self-start sm:self-auto"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear search &amp; filters</span>
                  </button>
                </div>

                {discoveredItems.length === 0 && discoveredVendors.length === 0 ? (
                  <div className="p-8 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center max-w-2xl mx-auto space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--chop-surface)] text-[#C45B3A] flex items-center justify-center mx-auto">
                      <Store className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="font-display font-extrabold text-lg sm:text-xl text-[var(--chop-text)]">
                        {activeCategoryObj
                          ? 'No menus available in this category yet.'
                          : 'No food listings available yet.'}
                      </h4>
                      <p className="text-xs sm:text-sm text-[var(--chop-muted)] max-w-md mx-auto leading-relaxed">
                        {activeCategoryObj
                          ? `Approved ${activeCategoryObj.name} kitchens in ${SERVICE_LOCATIONS[selectedLocation].name} will appear here as food businesses complete onboarding.`
                          : "We're currently onboarding food businesses. Check back as their menus become available."}
                      </p>
                      {(() => {
                        const matched = getDiscoverySuggestionMatch(searchQuery);
                        if (!matched?.category || activeCategoryObj) return null;
                        return (
                          <div className="pt-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[11px] font-medium text-[var(--chop-text-body)]">
                              Category: <strong className="text-[#C45B3A]">{matched.category.name}</strong>
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        className="py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-colors"
                      >
                        Clear Filters
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView('for-vendors');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="py-2.5 px-5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-80 transition-colors"
                      >
                        Become a Vendor
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* 1. Matching Dishes (Food Items) */}
                    {discoveredItems.length > 0 && (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display font-bold text-base sm:text-lg text-[var(--chop-text)]">
                            Dishes ({discoveredItems.length})
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {discoveredItems.map(({ item, vendor, category, isVendorOrderable: orderable }) => (
                            <article
                              key={item.id}
                              className="rounded-2xl border border-[var(--chop-border)] bg-[var(--chop-card)] overflow-hidden flex flex-col justify-between"
                            >
                              <div>
                                <div className="aspect-[16/10] w-full bg-[var(--chop-surface)] overflow-hidden">
                                  <DishImage
                                    src={item.imageUrl}
                                    alt={item.imageAlt || item.name}
                                    label={item.name}
                                    subtitle=""
                                    variant="card"
                                  />
                                </div>
                                <div className="p-4 space-y-1.5">
                                  <div className="flex items-start justify-between gap-2">
                                    <h5 className="font-display font-bold text-sm text-[var(--chop-text)]">
                                      {item.name}
                                    </h5>
                                    <span className="font-display font-bold text-sm text-[#C45B3A] shrink-0">
                                      {formatNaira(item.price)}
                                    </span>
                                  </div>
                                  <p className="text-xs text-[var(--chop-muted)] line-clamp-2 leading-relaxed">
                                    {item.description}
                                  </p>
                                  <p className="text-[11px] text-[var(--chop-muted)] pt-1">
                                    From <strong className="text-[var(--chop-text)]">{vendor.businessName}</strong>
                                    {item.servingInfo ? ` · ${item.servingInfo}` : ''}
                                    {category ? ` · ${category.name}` : ''}
                                  </p>
                                </div>
                              </div>

                              <div className="px-4 pb-4 pt-2 border-t border-[var(--chop-border)] flex items-center justify-between">
                                <span
                                  className={`text-[11px] font-semibold ${orderable ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                                    }`}
                                >
                                  {orderable
                                    ? `Prep ~${item.preparationMinutes} mins`
                                    : !vendor.isOpen
                                      ? 'Kitchen currently closed'
                                      : 'Orders paused'}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSelectedVendorStorefront(vendor)}
                                  className="py-1.5 px-3.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-colors"
                                >
                                  {orderable ? 'Order from Store' : 'View Store'}
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 2. Matching Food Businesses (Vendors) */}
                    {discoveredVendors.length > 0 && (
                      <div className="space-y-4">
                        <h4 className="font-display font-bold text-base sm:text-lg text-[var(--chop-text)]">
                          Food Businesses ({discoveredVendors.length})
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {discoveredVendors.map((vendor) => {
                            const vendorMenu = menuItems.filter((m) => m.vendorId === vendor.id);
                            const orderable = isVendorOrderable(vendor, vendorMenu);
                            const servedCategories = getVendorMenuCategories(vendor.id, vendorMenu);

                            return (
                              <article
                                key={vendor.id}
                                className="rounded-2xl border border-[var(--chop-border)] bg-[var(--chop-card)] overflow-hidden flex flex-col justify-between"
                              >
                                <div>
                                  {vendor.coverUrl && (
                                    <div className="aspect-[16/9] w-full bg-[var(--chop-surface)] overflow-hidden border-b border-[var(--chop-border)]">
                                      <DishImage
                                        src={vendor.coverUrl}
                                        alt={`${vendor.businessName} storefront`}
                                        variant="card"
                                      />
                                    </div>
                                  )}
                                  <div className="p-4 space-y-2">
                                    <div className="flex items-start justify-between gap-2">
                                      <div>
                                        {vendor.vendorType && (
                                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                                            {vendor.vendorType}
                                          </span>
                                        )}
                                        <h5 className="font-display font-bold text-base text-[var(--chop-text)]">
                                          {vendor.businessName}
                                        </h5>
                                      </div>
                                      <span
                                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${orderable
                                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                                          : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                          }`}
                                      >
                                        {orderable
                                          ? 'Accepting Orders'
                                          : !vendor.isOpen
                                            ? 'Closed'
                                            : 'Paused'}
                                      </span>
                                    </div>

                                    <p className="text-xs text-[var(--chop-muted)] line-clamp-2">
                                      {vendor.description}
                                    </p>

                                    {servedCategories.length > 0 && (
                                      <p className="text-[11px] text-[var(--chop-muted)]">
                                        Menu: {servedCategories.map((c) => c.name).join(' · ')}
                                      </p>
                                    )}

                                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--chop-muted)] pt-1">
                                      <span className="inline-flex items-center gap-1">
                                        <MapPin className="w-3 h-3 text-[#C45B3A]" aria-hidden="true" />
                                        {vendor.landmark}
                                      </span>
                                      <span className="inline-flex items-center gap-1">
                                        <Clock className="w-3 h-3" aria-hidden="true" />
                                        {vendor.openingHours}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="px-4 pb-4 pt-3 border-t border-[var(--chop-border)] flex items-center justify-between">
                                  <span className="text-xs font-medium text-[var(--chop-text)]">
                                    {vendor.pickupAvailable && vendor.deliveryAvailable
                                      ? 'Vendor Delivery & Pickup'
                                      : vendor.deliveryAvailable
                                        ? 'Vendor Delivery'
                                        : 'Customer Pickup'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedVendorStorefront(vendor)}
                                    className="py-1.5 px-3.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-colors"
                                  >
                                    View Menu &rarr;
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  );
};
