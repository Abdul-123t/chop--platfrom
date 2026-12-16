import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  MapPin,
  PauseCircle,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import {
  getCategoryBySlug,
  getVendorMenuCategories,
  getVendorShareUrl,
  isVendorOrderable,
} from '../../lib/taxonomy';
import { MenuItem, MenuItemOption, SelectedOption, Vendor } from '../../types';
import { DishImage } from '../common/DishImage';

interface VendorStorePageProps {
  vendor: Vendor | null;
}

export const VendorStorePage: React.FC<VendorStorePageProps> = ({ vendor }) => {
  const {
    menuItems,
    cart,
    addToCart,
    setIsCartDrawerOpen,
    setActiveView,
    favoriteVendorIds,
    toggleFavoriteVendor,
    setSelectedCategory,
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  if (!vendor || !vendor.isVerified || !vendor.isActivated) {
    return (
      <section className="min-h-[65vh] bg-[var(--chop-bg)] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[var(--chop-surface)] text-[#C45B3A] flex items-center justify-center mx-auto">
            <Store className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-black text-[var(--chop-text)]">
            Storefront Not Currently Published
          </h1>
          <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
            This kitchen storefront is either unavailable, pending verification, or paused from public directory listing on CHOP.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className="py-2.5 px-6 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
            >
              Explore Available Food
            </button>
            <button
              type="button"
              onClick={() => setActiveView('for-vendors')}
              className="py-2.5 px-6 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90"
            >
              Own a Food Business? Apply
            </button>
          </div>
        </div>
      </section>
    );
  }

  const vendorMenu = menuItems.filter((m) => m.vendorId === vendor.id);
  const categories = getVendorMenuCategories(vendor.id, vendorMenu);
  const normalizedQuery = searchTerm.trim().toLowerCase();
  const visibleMenu = vendorMenu.filter((item) => {
    if (activeCategory && item.categorySlug !== activeCategory) return false;
    if (normalizedQuery) {
      const hay = `${item.name} ${item.description} ${item.foodType || ''} ${(item.secondaryTags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const canOrder = isVendorOrderable(vendor, vendorMenu);
  const areaInfo = SERVICE_LOCATIONS[vendor.locationArea];
  const isFavourite = favoriteVendorIds.includes(vendor.id);
  const storeCartCount = cart.filter((c) => c.vendorId === vendor.id).reduce((s, c) => s + c.quantity, 0);

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(getVendorShareUrl(vendor));
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleOpenItem = (item: MenuItem) => {
    if (!item.options || item.options.length === 0) {
      addToCart({
        cartItemId: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        menuItemId: item.id,
        vendorId: vendor.id,
        vendorName: vendor.businessName,
        name: item.name,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt || item.name,
        unitPrice: item.price,
        quantity: 1,
        selectedOptions: [],
        itemTotal: item.price,
      });
      return;
    }
    setCustomizingItem(item);
    setQuantity(1);
    setSelectedOptions([]);
    setSpecialInstructions('');
  };

  const handleOptionSelect = (option: MenuItemOption, choiceName: string, priceDelta: number) => {
    setSelectedOptions((prev) => [
      ...prev.filter((o) => o.optionName !== option.name),
      { optionName: option.name, choiceName, priceDelta },
    ]);
  };

  const handleConfirmAdd = () => {
    if (!customizingItem) return;
    const optionsTotal = selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0);
    addToCart({
      cartItemId: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      menuItemId: customizingItem.id,
      vendorId: vendor.id,
      vendorName: vendor.businessName,
      name: customizingItem.name,
      imageUrl: customizingItem.imageUrl,
      imageAlt: customizingItem.imageAlt || customizingItem.name,
      unitPrice: customizingItem.price,
      quantity,
      selectedOptions,
      specialInstructions: specialInstructions.trim() || undefined,
      itemTotal: (customizingItem.price + optionsTotal) * quantity,
    });
    setCustomizingItem(null);
  };

  return (
    <article className="bg-[var(--chop-bg)] min-h-screen pb-20">
      {/* Header Banner */}
      <section className="bg-[var(--chop-card)] border-b border-[var(--chop-border)] pt-6 pb-8 sm:pt-10 sm:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveView('marketplace')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to CHOP Discovery</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="py-1.5 px-3 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text)] inline-flex items-center gap-1.5 hover:bg-[var(--chop-surface)]"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-[#C45B3A]" />}
                <span>{copiedLink ? 'Link Copied' : 'Share Store'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleFavoriteVendor(vendor.id)}
                aria-label={isFavourite ? 'Remove from favourite kitchens' : 'Save kitchen to favourites'}
                className="p-2 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] hover:bg-[var(--chop-surface)]"
              >
                <Heart className={`w-4 h-4 ${isFavourite ? 'fill-[#C45B3A] text-[#C45B3A]' : 'text-[var(--chop-muted)]'}`} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 h-52 sm:h-60 rounded-2xl overflow-hidden bg-[var(--chop-surface)] border border-[var(--chop-border)]">
              <DishImage
                src={vendor.coverUrl || vendor.logoUrl}
                alt={vendor.businessName}
                label={vendor.businessName}
                subtitle={vendor.vendorType || 'Approved Kitchen'}
              />
            </div>

            <div className="md:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Verified on CHOP</span>
                </span>
                <a
                  href={`/${vendor.locationArea}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveView(vendor.locationArea);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C45B3A] bg-[var(--chop-bg)] border border-[var(--chop-border)] px-2.5 py-0.5 rounded-full hover:underline"
                >
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                  <span>{areaInfo.name}</span>
                </a>
                {!canOrder && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-2.5 py-0.5 rounded-full">
                    <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Currently Paused / Closed</span>
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-black text-[var(--chop-text)] tracking-tight">
                {vendor.businessName}
              </h1>

              <p className="text-sm text-[var(--chop-muted)] leading-relaxed">
                {vendor.description}
              </p>

              <div className="pt-1 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[var(--chop-text-body)]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#C45B3A]" aria-hidden="true" />
                  <span>{vendor.openingHours}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C45B3A]" aria-hidden="true" />
                  <span>{vendor.landmark || vendor.address}</span>
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {vendor.deliveryAvailable && (
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)]">
                    Vendor Delivery{vendor.vendorDeliveryFee !== undefined ? ` (${formatNaira(vendor.vendorDeliveryFee)})` : ''}
                  </span>
                )}
                {vendor.pickupAvailable && (
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)]">
                    Customer Pickup
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[var(--chop-muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${vendor.businessName} menu...`}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none focus:border-[#C45B3A]"
            />
          </div>

          {storeCartCount > 0 && (
            <button
              type="button"
              onClick={() => setIsCartDrawerOpen(true)}
              className="py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold inline-flex items-center gap-2"
            >
              <ShoppingBag className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />
              <span>View Cart ({storeCartCount})</span>
            </button>
          )}
        </div>

        {/* Category Filter & Cross-Links */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                activeCategory === null
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                  : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
              }`}
            >
              All ({vendorMenu.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  activeCategory === cat.slug
                    ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                    : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Menu Grid */}
        {visibleMenu.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleMenu.map((item) => {
              const cat = getCategoryBySlug(item.categorySlug);
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex gap-4 justify-between"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h2 className="font-display font-bold text-base text-[var(--chop-text)] truncate">
                        {item.name}
                      </h2>
                      {!item.isAvailable && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-muted)]">
                          Sold Out
                        </span>
                      )}
                    </div>
                    {cat && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.slug);
                          setActiveView('marketplace');
                        }}
                        className="text-[11px] font-semibold text-[#C45B3A] hover:underline"
                      >
                        {cat.name}
                      </button>
                    )}
                    <p className="text-xs text-[var(--chop-muted)] line-clamp-2">{item.description}</p>
                    <div className="pt-2 flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[var(--chop-text)]">
                        {formatNaira(item.price)}
                      </span>
                      <button
                        type="button"
                        disabled={!canOrder || !item.isAvailable}
                        onClick={() => handleOpenItem(item)}
                        className="py-1.5 px-3.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#C45B3A]" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                  <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0">
                    <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} variant="thumb" />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center text-xs text-[var(--chop-muted)]">
            No matching dishes found on {vendor.businessName}&apos;s menu.
          </div>
        )}
      </section>

      {/* Option Customization Dialog */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] p-5 space-y-4">
            <h3 className="font-display font-bold text-lg text-[var(--chop-text)]">{customizingItem.name}</h3>
            {customizingItem.options.map((opt) => (
              <div key={opt.id} className="space-y-1.5">
                <p className="text-xs font-bold text-[var(--chop-text)]">{opt.name}</p>
                <div className="flex flex-wrap gap-1.5">
                  {opt.choices.map((c) => {
                    const active = selectedOptions.some((s) => s.optionName === opt.name && s.choiceName === c.name);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleOptionSelect(opt, c.name, c.priceDelta)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                          active
                            ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                            : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                        }`}
                      >
                        {c.name}{c.priceDelta > 0 ? ` (+${formatNaira(c.priceDelta)})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCustomizingItem(null)}
                className="py-2 px-4 rounded-xl border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-muted)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAdd}
                className="py-2 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
