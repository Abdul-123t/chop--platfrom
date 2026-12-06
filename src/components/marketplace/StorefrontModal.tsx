import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  Clock,
  ShieldCheck,
  ShoppingBag,
  Plus,
  Minus,
  PauseCircle,
  Heart,
  Bookmark,
  Share2,
  Check,
  Search,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import { getCategoryBySlug, getVendorMenuCategories, getVendorShareUrl, isVendorOrderable } from '../../lib/taxonomy';
import { MenuItem, MenuItemOption, SelectedOption } from '../../types';
import { DishImage } from '../common/DishImage';

export const StorefrontModal: React.FC = () => {
  const {
    selectedVendorStorefront,
    setSelectedVendorStorefront,
    menuItems,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    setIsCartDrawerOpen,
    currentUser,
    openSignIn,
    favoriteVendorIds,
    toggleFavoriteVendor,
    savedMenuItemIds,
    toggleSavedMenuItem,
  } = useStore();

  const [activeStoreCategory, setActiveStoreCategory] = useState<string | null>(null);
  const [storeSearchQuery, setStoreSearchQuery] = useState('');
  const [activeItemForCustomization, setActiveItemForCustomization] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<SelectedOption[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [copiedStoreLink, setCopiedStoreLink] = useState(false);

  useEffect(() => {
    setActiveStoreCategory(null);
    setStoreSearchQuery('');
  }, [selectedVendorStorefront?.id]);

  useEffect(() => {
    if (!selectedVendorStorefront) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeItemForCustomization) {
          setActiveItemForCustomization(null);
        } else {
          setSelectedVendorStorefront(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedVendorStorefront, activeItemForCustomization, setSelectedVendorStorefront]);

  if (!selectedVendorStorefront) return null;

  const vendor = selectedVendorStorefront;
  const vendorMenu = menuItems.filter(m => m.vendorId === vendor.id);
  const storeCategories = getVendorMenuCategories(vendor.id, vendorMenu);
  const normalizedStoreSearch = storeSearchQuery.trim().toLowerCase();
  const displayedMenu = vendorMenu.filter((m) => {
    if (activeStoreCategory && m.categorySlug !== activeStoreCategory) return false;
    if (normalizedStoreSearch) {
      const hay = `${m.name} ${m.description} ${m.foodType || ''} ${(m.secondaryTags || []).join(' ')}`.toLowerCase();
      if (!hay.includes(normalizedStoreSearch)) return false;
    }
    return true;
  });
  const canPlaceOrders = isVendorOrderable(vendor);
  const isFavVendor = favoriteVendorIds.includes(vendor.id);
  const storeCartItems = cart.filter((c) => c.vendorId === vendor.id);
  const storeCartCount = storeCartItems.reduce((sum, c) => sum + c.quantity, 0);
  const storeCartSubtotal = storeCartItems.reduce((sum, c) => sum + c.itemTotal, 0);

  const handleCopyStoreLink = async () => {
    const shareUrl = getVendorShareUrl(vendor);
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedStoreLink(true);
      setTimeout(() => setCopiedStoreLink(false), 2200);
    } catch {
      setCopiedStoreLink(false);
    }
  };

  const openCustomization = (item: MenuItem) => {
    setActiveItemForCustomization(item);
    setQuantity(1);
    setSelectedOptions([]);
    setSpecialInstructions('');
  };

  const handleOptionToggle = (option: MenuItemOption, choiceName: string, priceDelta: number) => {
    setSelectedOptions(prev => {
      // Remove previous selection for this option group
      const filtered = prev.filter(o => o.optionName !== option.name);
      return [...filtered, { optionName: option.name, choiceName, priceDelta }];
    });
  };

  const handleAddToCart = () => {
    if (!activeItemForCustomization) return;

    const optionsDelta = selectedOptions.reduce((acc, opt) => acc + opt.priceDelta, 0);
    const itemTotal = (activeItemForCustomization.price + optionsDelta) * quantity;

    addToCart({
      cartItemId: `cart_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      menuItemId: activeItemForCustomization.id,
      vendorId: vendor.id,
      vendorName: vendor.businessName,
      name: activeItemForCustomization.name,
      imageUrl: activeItemForCustomization.imageUrl,
      imageAlt: activeItemForCustomization.imageAlt || activeItemForCustomization.name,
      unitPrice: activeItemForCustomization.price,
      quantity,
      selectedOptions,
      specialInstructions: specialInstructions.trim() || undefined,
      itemTotal,
    });

    setActiveItemForCustomization(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-label={`${vendor.businessName} menu`}
    >
      <div className="bg-[var(--chop-bg)] rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-5xl w-full overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[90vh] animate-in zoom-in-95 duration-200 relative">

        {/* Vendor Header Cover & Badge */}
        {vendor.coverUrl && (
          <div className="h-36 sm:h-44 w-full bg-[#141414] overflow-hidden shrink-0">
            <DishImage
              src={vendor.coverUrl}
              alt={`${vendor.businessName} storefront`}
              variant="card"
            />
          </div>
        )}
        <div className="relative bg-[#141414] text-white p-6 sm:p-8">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyStoreLink}
              aria-label="Copy shareable storefront link"
              title="Copy shareable store link"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-full bg-black/40 text-white/85 hover:text-white hover:bg-black/60 text-[11px] font-semibold transition-colors"
            >
              {copiedStoreLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedStoreLink ? 'Copied' : 'Share'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  openSignIn();
                  return;
                }
                toggleFavoriteVendor(vendor.id);
              }}
              aria-label={isFavVendor ? 'Remove from saved kitchens' : 'Save kitchen'}
              className={`p-2 rounded-full transition-colors ${isFavVendor
                ? 'bg-[#C45B3A] text-white'
                : 'bg-black/40 text-white/80 hover:text-white hover:bg-black/60'
                }`}
            >
              <Heart className={`w-4 h-4 ${isFavVendor ? 'fill-white' : ''}`} />
            </button>
            <button
              onClick={() => {
                setActiveStoreCategory(null);
                setSelectedVendorStorefront(null);
              }}
              className="p-2 rounded-full bg-black/40 text-white/80 hover:text-white hover:bg-black/60 transition-colors"
              aria-label="Close storefront"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-16">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#C45B3A] text-white">
                  {SERVICE_LOCATIONS[vendor.locationArea].name}
                </span>
                {vendor.vendorType && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/90">
                    {vendor.vendorType}
                  </span>
                )}
                {vendor.isVerified && (
                  <span className="flex items-center gap-1 text-[11px] text-white/90">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Verified Kitchen
                  </span>
                )}
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
                {vendor.businessName}
              </h2>
              <p className="text-xs sm:text-sm text-white/80 mt-1 max-w-md">
                {vendor.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-white/70">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#C45B3A]" />
                  {vendor.address} ({vendor.landmark})
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {vendor.openingHours}
                </span>
                <span>
                  {vendor.pickupAvailable && vendor.deliveryAvailable
                    ? 'Vendor Delivery & Pickup'
                    : vendor.deliveryAvailable
                      ? 'Vendor Delivery'
                      : 'Customer Pickup'}
                </span>
              </div>
            </div>

            {/* Closed or Paused Store Alert */}
            {!canPlaceOrders && (
              <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs flex items-center gap-2">
                <PauseCircle className="w-5 h-5 shrink-0 text-amber-300" />
                <span>
                  {!vendor.isOpen
                    ? 'Store currently closed. Menu open for browsing only.'
                    : 'Store taking a short break. New orders paused.'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Desktop 2-Column Storefront Body (Menu + Sticky Desktop Bag Summary) */}
        <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">

          {/* Storefront Menu Column */}
          <div className="p-5 sm:p-6 overflow-y-auto flex-1 lg:col-span-8 space-y-4">
          {/* Transparent Fulfillment & Vendor Delivery Policy Strip */}
          {(vendor.deliveryAvailable || vendor.pickupAvailable) && (
            <div className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs space-y-1.5">
              {vendor.deliveryAvailable && (
                <p className="text-[var(--chop-text-body)]">
                  <strong className="text-[var(--chop-text)]">Vendor Delivery:</strong>{' '}
                  {vendor.vendorDeliveryFee !== undefined
                    ? `${formatNaira(vendor.vendorDeliveryFee)} delivery fee`
                    : 'Hub standard delivery rate'}
                  {vendor.deliveryAreas && vendor.deliveryAreas.length > 0
                    ? ` · Serves ${vendor.deliveryAreas.map((a) => SERVICE_LOCATIONS[a].name).join(' & ')}`
                    : ''}
                  {vendor.deliveryConditions ? ` · ${vendor.deliveryConditions}` : ''}
                </p>
              )}
              {vendor.pickupAvailable && (
                <p className="text-[var(--chop-text-body)]">
                  <strong className="text-[var(--chop-text)]">Customer Pickup:</strong>{' '}
                  {vendor.pickupInstructions || `Collect directly from ${vendor.address} (${vendor.landmark}).`}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-base text-[var(--chop-text)]">
                Menu
              </h3>
              <span className="text-xs text-[var(--chop-muted)]">
                ({displayedMenu.length} item{displayedMenu.length !== 1 ? 's' : ''})
              </span>
            </div>

            {vendorMenu.length > 0 && (
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[var(--chop-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={storeSearchQuery}
                  onChange={(e) => setStoreSearchQuery(e.target.value)}
                  placeholder="Search this kitchen's menu..."
                  aria-label="Search this kitchen's menu"
                  className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A]"
                />
                {storeSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setStoreSearchQuery('')}
                    aria-label="Clear menu search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Menu Category Filter Tabs inside Store */}
          {storeCategories.length > 1 && (
            <div className="flex flex-wrap gap-2 pb-1">
              <button
                type="button"
                onClick={() => setActiveStoreCategory(null)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${activeStoreCategory === null
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                  : 'bg-[var(--chop-card)] text-[var(--chop-text)] border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
                  }`}
              >
                All Items
              </button>
              {storeCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveStoreCategory(cat.slug)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${activeStoreCategory === cat.slug
                    ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                    : 'bg-[var(--chop-card)] text-[var(--chop-text)] border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
                    }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {displayedMenu.length === 0 ? (
            <div className="text-center py-12 bg-[var(--chop-card)] rounded-2xl border border-[var(--chop-border)] p-6 text-xs text-[var(--chop-muted)] space-y-2">
              <ShoppingBag className="w-8 h-8 mx-auto text-[var(--chop-muted)]" />
              <p className="font-semibold text-[var(--chop-text)]">No menu items available</p>
              <p>This kitchen has not published items in this category yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {displayedMenu.map((item) => {
                const isSavedItem = savedMenuItemIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col justify-between hover:border-[var(--chop-text)]/30 transition-all"
                  >
                    <div>
                      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden mb-3 bg-[var(--chop-surface)] relative">
                        <DishImage
                          src={item.imageUrl}
                          alt={item.imageAlt || item.name}
                          label={item.name}
                          subtitle=""
                          variant="card"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!currentUser) {
                              openSignIn();
                              return;
                            }
                            toggleSavedMenuItem(item.id);
                          }}
                          aria-label={isSavedItem ? 'Remove saved dish' : 'Save dish'}
                          className={`absolute top-2 right-2 p-1.5 rounded-full border transition-colors ${isSavedItem
                            ? 'bg-[var(--chop-accent)] text-white border-[var(--chop-accent)]'
                            : 'bg-[var(--chop-card)]/90 text-[var(--chop-text)] border-[var(--chop-border)] hover:bg-[var(--chop-card)]'
                            }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSavedItem ? 'fill-white' : ''}`} />
                        </button>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display font-bold text-sm text-[var(--chop-text)]">
                          {item.name}
                        </h4>
                        <span className="font-display font-bold text-xs text-[var(--chop-accent)]">
                          {formatNaira(item.price)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--chop-muted)] mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-[var(--chop-border)] flex items-center justify-between">
                      <span className="text-[10px] text-[var(--chop-muted)]">
                        {getCategoryBySlug(item.categorySlug)?.name || 'Dish'}
                        {item.servingInfo ? ` · ${item.servingInfo}` : ` · ~${item.preparationMinutes} mins`}
                      </span>
                      <button
                        type="button"
                        disabled={!canPlaceOrders || !item.isAvailable}
                        onClick={() => openCustomization(item)}
                        className="py-1.5 px-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-40 transition-all flex items-center gap-1"
                      >
                        <span>{!item.isAvailable ? 'Sold Out' : !canPlaceOrders ? 'Unavailable' : 'Order'}</span>
                        {canPlaceOrders && item.isAvailable && <Plus className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </div>

          {/* Sticky Desktop Store Order Bag (lg+) */}
          <aside className="hidden lg:flex lg:col-span-4 flex-col bg-[var(--chop-card)] border-l border-[var(--chop-border)] min-h-0">
            <div className="p-4 border-b border-[var(--chop-border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#C45B3A]" />
                <span className="font-display font-bold text-sm text-[var(--chop-text)]">
                  Your Order Bag
                </span>
              </div>
              <span className="text-xs font-semibold text-[var(--chop-muted)]">
                {storeCartCount} item{storeCartCount !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {storeCartItems.length === 0 ? (
                <div className="text-center py-12 px-3 space-y-2 text-xs text-[var(--chop-muted)]">
                  <ShoppingBag className="w-7 h-7 mx-auto opacity-40" />
                  <p className="font-semibold text-[var(--chop-text)]">Your bag is empty</p>
                  <p>Select dishes from {vendor.businessName} to review pricing and check out.</p>
                </div>
              ) : (
                storeCartItems.map((ci) => (
                  <div
                    key={ci.cartItemId}
                    className="p-3 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-display font-bold text-[var(--chop-text)] leading-snug">
                        {ci.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(ci.cartItemId)}
                        aria-label={`Remove ${ci.name}`}
                        className="text-[var(--chop-muted)] hover:text-red-500 p-0.5 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {ci.selectedOptions && ci.selectedOptions.length > 0 && (
                      <p className="text-[11px] text-[var(--chop-muted)]">
                        {ci.selectedOptions.map((o) => o.choiceName).join(', ')}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5 bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(ci.cartItemId, -1)}
                          aria-label={`Decrease ${ci.name} quantity`}
                          className="p-1 hover:bg-[var(--chop-surface)] rounded"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-1.5 font-bold text-[var(--chop-text)]">{ci.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(ci.cartItemId, 1)}
                          aria-label={`Increase ${ci.name} quantity`}
                          className="p-1 hover:bg-[var(--chop-surface)] rounded"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-display font-bold text-[var(--chop-text)]">
                        {formatNaira(ci.itemTotal)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {storeCartItems.length > 0 && (
              <div className="p-4 border-t border-[var(--chop-border)] space-y-3 bg-[var(--chop-card)]">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--chop-muted)]">Items Subtotal</span>
                  <span className="font-display font-bold text-base text-[var(--chop-text)]">
                    {formatNaira(storeCartSubtotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedVendorStorefront(null);
                    setIsCartDrawerOpen(true);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-2 transition-all"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </aside>
        </div>

        {/* Mobile/Tablet Bottom Sticky Bag Summary Strip */}
        {storeCartItems.length > 0 && (
          <div className="lg:hidden p-3 bg-[var(--chop-card)] border-t border-[var(--chop-border)]">
            <button
              type="button"
              onClick={() => {
                setSelectedVendorStorefront(null);
                setIsCartDrawerOpen(true);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold flex items-center justify-between"
            >
              <span>
                View Order Bag ({storeCartCount} item{storeCartCount !== 1 ? 's' : ''})
              </span>
              <span className="flex items-center gap-1.5 font-display font-bold">
                {formatNaira(storeCartSubtotal)}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        )}

        {/* Customization Modal Sub-Sheet */}
        {activeItemForCustomization && (
          <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150">
            <div className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-md w-full border border-[var(--chop-border)] shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">

              <div className="flex justify-between items-start gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                    <DishImage
                      src={activeItemForCustomization.imageUrl}
                      alt={activeItemForCustomization.imageAlt || activeItemForCustomization.name}
                      variant="thumb"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display text-lg font-bold text-[var(--chop-text)] truncate">
                      {activeItemForCustomization.name}
                    </h4>
                    <p className="text-xs font-semibold text-[var(--chop-accent)]">
                      Base: {formatNaira(activeItemForCustomization.price)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveItemForCustomization(null)}
                  className="p-1 rounded-full text-[var(--chop-muted)] hover:bg-[var(--chop-surface)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Options */}
              {activeItemForCustomization.options && activeItemForCustomization.options.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-[var(--chop-border)]">
                  {activeItemForCustomization.options.map((opt) => (
                    <div key={opt.id} className="space-y-1.5">
                      <span className="text-xs font-bold text-[var(--chop-text)] block">
                        {opt.name}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {opt.choices.map((choice) => {
                          const isSelected = selectedOptions.some(
                            o => o.optionName === opt.name && o.choiceName === choice.name
                          );

                          return (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() => handleOptionToggle(opt, choice.name, choice.priceDelta)}
                              className={`p-2 rounded-xl text-left text-xs border transition-all ${isSelected
                                ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                                : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                                }`}
                            >
                              <div className="font-semibold">{choice.name}</div>
                              {choice.priceDelta > 0 && (
                                <div className="text-[10px] opacity-80">+{formatNaira(choice.priceDelta)}</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Special Kitchen Note */}
              <div>
                <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                  Special Kitchen Instructions
                </label>
                <input
                  type="text"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="e.g. Less pepper, separate stew, extra spoon..."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                />
              </div>

              {/* Quantity and Add Button */}
              <div className="pt-2 border-t border-[var(--chop-border)] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 bg-[var(--chop-surface)] p-1.5 rounded-xl">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 rounded bg-[var(--chop-card)] text-[var(--chop-text)]"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold px-2 text-[var(--chop-text)]">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 rounded bg-[var(--chop-card)] text-[var(--chop-text)]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-3 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-[var(--chop-accent)]" />
                  <span>Add to Cart</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
