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
} from 'lucide-react';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import {
  discoverMenuItems,
  discoverVendors,
  getActiveCollections,
  getCategoryBySlug,
  getCollectionBySlug,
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
    selectedCategory,
    setSelectedCategory,
    selectedCollection,
    setSelectedCollection,
    searchQuery,
    setSearchQuery,
    approvedVendors,
    menuItems,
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
    });
    return colItems.length > 0;
  });

  const activeCategoryObj = getCategoryBySlug(selectedCategory);
  const activeCollectionObj = getCollectionBySlug(selectedCollection);

  const hasActiveFilter = Boolean(
    selectedCategory || selectedCollection || searchQuery.trim()
  );

  const discoveredItems = hasActiveFilter
    ? discoverMenuItems({
        approvedVendors,
        menuItems,
        selectedLocation,
        selectedCategory,
        selectedCollection,
        searchQuery,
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
      })
    : [];

  const handleClearFilters = () => {
    setSelectedCategory(null);
    setSelectedCollection(null);
    setSearchQuery('');
  };

  // When zero categories are populated and user has not searched/deep-linked a filter,
  // avoid showing 11 empty categories prominently in live discovery.
  if (populatedCategories.length === 0 && !hasActiveFilter) {
    return null;
  }

  return (
    <section
      id="food-categories"
      className="py-10 sm:py-14 bg-[#F7F6F2]"
      aria-label="Food & Vendor Discovery"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* ── Populated Categories (Only shown when real approved menu items exist) ── */}
        {populatedCategories.length > 0 && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#C45B3A] block mb-1.5">
                  Food Categories
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414]">
                  Explore Food Categories
                </h2>
                <p className="text-xs sm:text-sm text-[#77736C] mt-1 max-w-xl leading-relaxed">
                  Browse categories with active dishes in {SERVICE_LOCATIONS[selectedLocation].name}.
                </p>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141414] hover:text-[#C45B3A] self-start sm:self-auto bg-white px-3.5 py-2 rounded-full border border-[#E6E2DA] transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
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
                      className={`w-full h-full group text-left rounded-2xl border overflow-hidden transition-colors duration-200 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
                        isSelected
                          ? 'bg-[#141414] text-white border-[#141414]'
                          : 'bg-white hover:bg-[#FAF9F6] border-[#E6E2DA] text-[#191919] hover:border-[#141414]/35'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#F0EEE8] border-b border-[#E6E2DA]/70 relative shrink-0">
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
                              className={`text-[10px] font-bold tracking-widest uppercase ${
                                isSelected ? 'text-[#C45B3A]' : 'text-[#77736C]'
                              }`}
                            >
                              {orderLabel}
                            </span>
                            <ArrowRight
                              className={`w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 ${
                                isSelected ? 'text-[#C45B3A]' : 'text-[#77736C]'
                              }`}
                              aria-hidden="true"
                            />
                          </div>

                          <h3
                            className={`font-display font-bold text-base leading-snug ${
                              isSelected ? 'text-white' : 'text-[#141414]'
                            }`}
                          >
                            {cat.name}
                          </h3>

                          <p
                            className={`text-xs mt-1.5 leading-relaxed ${
                              isSelected ? 'text-white/80' : 'text-[#77736C]'
                            }`}
                          >
                            {cat.tagline}
                          </p>
                        </div>

                        <p
                          className={`text-[11px] pt-3 mt-3 border-t leading-relaxed ${
                            isSelected
                              ? 'border-white/15 text-white/70'
                              : 'border-[#E6E2DA] text-[#77736C]'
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
          <div className="pt-6 border-t border-[#E6E2DA]">
            <div className="mb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A] block">
                Curated Collections
              </span>
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#141414] mt-0.5">
                Group &amp; Sharing Bundles
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeCollections.map((collection) => {
                const isColSelected = selectedCollection === collection.slug;

                return (
                  <div
                    key={collection.id}
                    className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isColSelected
                        ? 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-white border-[#E6E2DA] text-[#191919]'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#C45B3A] shrink-0" aria-hidden="true" />
                        <h4 className="font-display font-bold text-base">
                          {collection.title}
                        </h4>
                      </div>
                      <p className={`text-xs ${isColSelected ? 'text-white/80' : 'text-[#77736C]'}`}>
                        {collection.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCollection(isColSelected ? null : collection.slug)
                      }
                      aria-pressed={isColSelected}
                      className={`shrink-0 py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors ${
                        isColSelected
                          ? 'bg-white text-[#141414]'
                          : 'bg-[#F7F6F2] text-[#141414] border border-[#E6E2DA] hover:bg-[#F0EEE8]'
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E6E2DA]">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A] block">
                  Discovery Results &bull; {SERVICE_LOCATIONS[selectedLocation].name}
                </span>
                <h3 className="font-display font-extrabold text-xl text-[#141414]">
                  {activeCategoryObj?.name ||
                    activeCollectionObj?.title ||
                    `Search: "${searchQuery}"`}
                </h3>
              </div>

              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#141414] hover:text-[#C45B3A] self-start sm:self-auto"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear search &amp; filters</span>
              </button>
            </div>

            {discoveredItems.length === 0 && discoveredVendors.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#E6E2DA] text-center max-w-2xl mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F0EEE8] text-[#C45B3A] flex items-center justify-center mx-auto">
                  <Store className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-display font-extrabold text-lg sm:text-xl text-[#141414]">
                    {activeCategoryObj
                      ? `No approved menus in ${activeCategoryObj.name} in ${SERVICE_LOCATIONS[selectedLocation].name}.`
                      : `No matching dishes or vendors found in ${SERVICE_LOCATIONS[selectedLocation].name}.`}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#77736C] max-w-md mx-auto leading-relaxed">
                    Try another search term, switch service hub, or check approved kitchens as new food businesses complete verification.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="py-2.5 px-5 rounded-full bg-[#141414] text-white text-xs font-semibold hover:bg-black transition-colors"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView('for-vendors');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="py-2.5 px-5 rounded-full bg-[#F0EEE8] text-[#141414] text-xs font-semibold hover:bg-[#E6E2DA] transition-colors"
                  >
                    Onboard a Food Business
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* 1. Matching Dishes (Food Items) */}
                {discoveredItems.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-display font-bold text-base sm:text-lg text-[#141414]">
                        Dishes ({discoveredItems.length})
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {discoveredItems.map(({ item, vendor, category, isVendorOrderable: orderable }) => (
                        <article
                          key={item.id}
                          className="rounded-2xl border border-[#E6E2DA] bg-white overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <div className="aspect-[16/10] w-full bg-[#F0EEE8] overflow-hidden">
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
                                <h5 className="font-display font-bold text-sm text-[#141414]">
                                  {item.name}
                                </h5>
                                <span className="font-display font-bold text-sm text-[#C45B3A] shrink-0">
                                  {formatNaira(item.price)}
                                </span>
                              </div>
                              <p className="text-xs text-[#77736C] line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                              <p className="text-[11px] text-[#77736C] pt-1">
                                From <strong className="text-[#141414]">{vendor.businessName}</strong>
                                {item.servingInfo ? ` · ${item.servingInfo}` : ''}
                                {category ? ` · ${category.name}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="px-4 pb-4 pt-2 border-t border-[#E6E2DA] flex items-center justify-between">
                            <span
                              className={`text-[11px] font-semibold ${
                                orderable ? 'text-emerald-700' : 'text-amber-700'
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
                              className="py-1.5 px-3.5 rounded-xl bg-[#141414] text-white text-xs font-semibold hover:bg-black transition-colors"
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
                    <h4 className="font-display font-bold text-base sm:text-lg text-[#141414]">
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
                            className="rounded-2xl border border-[#E6E2DA] bg-white overflow-hidden flex flex-col justify-between"
                          >
                            <div>
                              {vendor.coverUrl && (
                                <div className="aspect-[16/9] w-full bg-[#F0EEE8] overflow-hidden border-b border-[#E6E2DA]">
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
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#77736C]">
                                        {vendor.vendorType}
                                      </span>
                                    )}
                                    <h5 className="font-display font-bold text-base text-[#141414]">
                                      {vendor.businessName}
                                    </h5>
                                  </div>
                                  <span
                                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                                      orderable
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {orderable
                                      ? 'Accepting Orders'
                                      : !vendor.isOpen
                                      ? 'Closed'
                                      : 'Paused'}
                                  </span>
                                </div>

                                <p className="text-xs text-[#77736C] line-clamp-2">
                                  {vendor.description}
                                </p>

                                {servedCategories.length > 0 && (
                                  <p className="text-[11px] text-[#77736C]">
                                    Menu: {servedCategories.map((c) => c.name).join(' · ')}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#77736C] pt-1">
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

                            <div className="px-4 pb-4 pt-3 border-t border-[#E6E2DA] flex items-center justify-between">
                              <span className="text-xs font-medium text-[#141414]">
                                {vendor.pickupAvailable && vendor.deliveryAvailable
                                  ? 'Delivery & Pickup'
                                  : vendor.deliveryAvailable
                                  ? 'Delivery'
                                  : 'Pickup'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedVendorStorefront(vendor)}
                                className="py-1.5 px-3.5 rounded-xl bg-[#141414] text-white text-xs font-semibold hover:bg-black transition-colors"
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
    </section>
  );
};
