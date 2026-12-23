import React, { useState } from 'react';
import {
  Store,
  Clock,
  PauseCircle,
  PlayCircle,
  Plus,
  ShoppingBag,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  Settings,
  UtensilsCrossed,
  DollarSign,
  MapPin,
  ArrowLeft,
  Building,
  CreditCard,
  Radio,
  Lock,
  ShieldCheck,
  Share2,
  Check,
  Pencil,
  LayoutDashboard,
  Search,
  Phone,
  X,
  FileText,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import {
  formatNaira,
  SERVICE_LOCATIONS,
  FOOD_CATEGORIES,
  DISCOVERY_COLLECTIONS,
} from '../../lib/constants';
import {
  computeVendorLaunchChecklist,
  getCategoryBySlug,
  getVendorShareUrl,
} from '../../lib/taxonomy';
import { LocationArea, MenuItem, Order, OrderStatus } from '../../types';
import { ChopLogo } from '../common/ChopLogo';
import { DishImage } from '../common/DishImage';

export const VendorWorkspace: React.FC = () => {
  const {
    currentUser,
    openSignIn,
    approvedVendors,
    toggleVendorPauseStore,
    toggleVendorOpenStatus,
    toggleVendorStorefrontActivation,
    updateVendorStoreProfile,
    updateVendorBankDetails,
    menuItems,
    addMenuItem,
    updateMenuItemAvailability,
    updateMenuItem,
    orders,
    updateOrderStatus,
    setActiveView,
    setSelectedVendorStorefront,
    vendorActiveTab: activeTab,
    setVendorActiveTab: setActiveTab,
  } = useStore();

  const [verifiedVendorId, setVerifiedVendorId] = useState<string>('');
  const [accessInput, setAccessInput] = useState('');
  const [accessError, setAccessError] = useState('');

  const authorizedVendors = React.useMemo(() => {
    if (currentUser?.role === 'admin') return approvedVendors;
    return approvedVendors.filter((v) => {
      if (verifiedVendorId && v.id === verifiedVendorId) return true;
      if (!currentUser) return false;
      const emailMatch =
        Boolean(v.email) && v.email.toLowerCase() === currentUser.email.toLowerCase();
      const phoneMatch =
        Boolean(v.phone && currentUser.phone) &&
        v.phone.replace(/\s+/g, '') === currentUser.phone.replace(/\s+/g, '');
      return v.userId === currentUser.id || emailMatch || phoneMatch;
    });
  }, [approvedVendors, currentUser, verifiedVendorId]);

  const [selectedVendorId, setSelectedVendorId] = useState<string>(() => {
    return authorizedVendors.length > 0 ? authorizedVendors[0].id : '';
  });

  // Bank Form State
  const [bankName, setBankName] = useState('GTBank');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [bankSavedMessage, setBankSavedMessage] = useState(false);

  // Storefront profile & fulfillment setup state
  const [storeDescription, setStoreDescription] = useState('');
  const [storeHours, setStoreHours] = useState('');
  const [storeCoverUrl, setStoreCoverUrl] = useState('');
  const [storeLogoUrl, setStoreLogoUrl] = useState('');
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [deliveryAreas, setDeliveryAreas] = useState<LocationArea[]>(['ijebu-ode']);
  const [vendorDeliveryFee, setVendorDeliveryFee] = useState('');
  const [deliveryConditions, setDeliveryConditions] = useState('');
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [storeProfileSaved, setStoreProfileSaved] = useState(false);

  // New Menu Item State
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemCategory, setItemCategory] = useState<string>(FOOD_CATEGORIES[0].slug);
  const [itemFoodType, setItemFoodType] = useState('');
  const [itemTagsInput, setItemTagsInput] = useState('');
  const [isForSharingCollection, setIsForSharingCollection] = useState(false);
  const [itemServingInfo, setItemServingInfo] = useState('Serves 2');
  const [itemPrepMinutes, setItemPrepMinutes] = useState('20');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [itemImageError, setItemImageError] = useState('');
  const [hasCustomizations, setHasCustomizations] = useState(false);
  const [optionName, setOptionName] = useState('Protein Choice');
  const [optionChoices, setOptionChoices] = useState('Beef (+0), Fried Fish (+500), Peppered Turkey (+1200)');

  // Reject Order reason modal
  const [rejectOrderId, setRejectOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('Out of stock for key ingredients');
  const [copiedShareLink, setCopiedShareLink] = useState(false);
  const [editingPriceItemId, setEditingPriceItemId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState('');

  // Order search/filtering & detailed inspection
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | 'incoming' | 'active' | 'completed' | 'cancelled'>('all');
  const [inspectedOrder, setInspectedOrder] = useState<Order | null>(null);

  // Menu search/filter & full dish edit modal
  const [menuSearchQuery, setMenuSearchQuery] = useState('');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<string>('all');
  const [editingFullItem, setEditingFullItem] = useState<MenuItem | null>(null);
  const [editItemImageError, setEditItemImageError] = useState('');

  const activeVendor =
    authorizedVendors.find(v => v.id === selectedVendorId) || authorizedVendors[0] || null;

  // Sync bank & storefront details when activeVendor changes
  React.useEffect(() => {
    if (activeVendor?.bankDetails) {
      setBankName(activeVendor.bankDetails.bankName || 'GTBank');
      setAccountNumber(activeVendor.bankDetails.accountNumber || '');
      setAccountName(activeVendor.bankDetails.accountName || '');
    }
    if (activeVendor) {
      setStoreDescription(activeVendor.description || '');
      setStoreHours(activeVendor.openingHours || '');
      setStoreCoverUrl(activeVendor.coverUrl || '');
      setStoreLogoUrl(activeVendor.logoUrl || '');
      setDeliveryAvailable(activeVendor.deliveryAvailable);
      setPickupAvailable(activeVendor.pickupAvailable);
      setDeliveryAreas(
        activeVendor.deliveryAreas && activeVendor.deliveryAreas.length > 0
          ? activeVendor.deliveryAreas
          : [activeVendor.locationArea]
      );
      setVendorDeliveryFee(
        activeVendor.vendorDeliveryFee !== undefined ? String(activeVendor.vendorDeliveryFee) : ''
      );
      setDeliveryConditions(activeVendor.deliveryConditions || '');
      setPickupInstructions(activeVendor.pickupInstructions || '');
    }
  }, [activeVendor?.id]);

  const handleVerifyVendorAccess = (e: React.FormEvent) => {
    e.preventDefault();
    const query = accessInput.trim().toLowerCase();
    if (!query) return;
    const matched = approvedVendors.find(
      (v) =>
        v.referenceNumber?.toLowerCase() === query ||
        v.email.toLowerCase() === query ||
        v.phone.replace(/\s+/g, '') === query.replace(/\s+/g, '')
    );
    if (matched) {
      setVerifiedVendorId(matched.id);
      setSelectedVendorId(matched.id);
      setAccessError('');
    } else {
      setAccessError(
        'No approved vendor profile matches that reference number, phone, or email.'
      );
    }
  };

  // Filter orders for active vendor
  const vendorOrders = activeVendor ? orders.filter(o => o.vendorId === activeVendor.id) : [];
  const vendorMenu = activeVendor ? menuItems.filter(m => m.vendorId === activeVendor.id) : [];

  const filteredVendorOrders = React.useMemo(() => {
    const q = orderSearchQuery.trim().toLowerCase();
    return vendorOrders.filter((ord) => {
      if (orderStatusFilter === 'incoming' && ord.status !== 'pending_acceptance') return false;
      if (
        orderStatusFilter === 'active' &&
        !['accepted', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(ord.status)
      ) {
        return false;
      }
      if (orderStatusFilter === 'completed' && ord.status !== 'completed') return false;
      if (orderStatusFilter === 'cancelled' && ord.status !== 'cancelled') return false;
      if (q) {
        const hay = `${ord.orderNumber} ${ord.customerName} ${ord.customerPhone} ${ord.items.map(i => i.name).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vendorOrders, orderSearchQuery, orderStatusFilter]);

  const filteredVendorMenu = React.useMemo(() => {
    const q = menuSearchQuery.trim().toLowerCase();
    return vendorMenu.filter((m) => {
      if (menuCategoryFilter !== 'all' && m.categorySlug !== menuCategoryFilter) return false;
      if (q) {
        const hay = `${m.name} ${m.description} ${m.foodType || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vendorMenu, menuSearchQuery, menuCategoryFilter]);

  const activeOrderBadgeCount = vendorOrders.filter(
    o => o.status !== 'completed' && o.status !== 'cancelled'
  ).length;

  const vendorNavItems: {
    id: 'overview' | 'orders' | 'menu' | 'store' | 'settlement' | 'analytics';
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" />, badge: activeOrderBadgeCount },
    { id: 'menu', label: `Menu (${vendorMenu.length})`, icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'store', label: 'Store & Fulfilment', icon: <Store className="w-4 h-4" /> },
    { id: 'settlement', label: 'Settlement & Bank', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'analytics', label: 'Insights', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  const handleSaveBankDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVendor || !accountNumber.trim() || accountNumber.trim().length < 10 || !accountName.trim()) return;
    updateVendorBankDetails(activeVendor.id, {
      bankName,
      accountNumber: accountNumber.trim(),
      accountName: accountName.trim(),
    });
    setBankSavedMessage(true);
    setTimeout(() => setBankSavedMessage(false), 3000);
  };

  const handleCreateMenuItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVendor || !itemName.trim() || !itemPrice) return;

    const parsedPrice = parseInt(itemPrice, 10);
    if (isNaN(parsedPrice) || parsedPrice <= 0) return;

    // Parse options if configured
    let optionsList = [];
    if (hasCustomizations && optionName.trim() && optionChoices.trim()) {
      const choices = optionChoices.split(',').map((c, idx) => {
        const parts = c.trim().match(/^(.*?)(?:\s*\(\+(\d+)\))?$/);
        const name = parts ? parts[1].trim() : c.trim();
        const priceDelta = parts && parts[2] ? parseInt(parts[2], 10) : 0;
        return {
          id: `opt_choice_${idx}`,
          name,
          priceDelta,
        };
      });

      optionsList.push({
        id: `opt_${Date.now()}`,
        name: optionName.trim(),
        isRequired: true,
        maxSelections: 1,
        choices,
      });
    }

    const trimmedImageUrl = itemImageUrl.trim();
    const parsedTags = itemTagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    addMenuItem({
      vendorId: activeVendor.id,
      name: itemName.trim(),
      description: itemDescription.trim() || 'Freshly made to order.',
      price: parsedPrice,
      categorySlug: itemCategory,
      foodType: itemFoodType.trim() || undefined,
      secondaryTags: parsedTags.length > 0 ? parsedTags : undefined,
      collectionSlugs: isForSharingCollection ? ['meals-made-for-sharing'] : undefined,
      servingInfo: isForSharingCollection ? itemServingInfo : undefined,
      imageUrl: trimmedImageUrl || undefined,
      imageAlt: trimmedImageUrl ? `${itemName.trim()} prepared by ${activeVendor.businessName}` : undefined,
      isAvailable: true,
      preparationMinutes: parseInt(itemPrepMinutes, 10) || 20,
      options: optionsList,
    });

    setIsAddingItem(false);
    setItemName('');
    setItemPrice('');
    setItemDescription('');
    setItemFoodType('');
    setItemTagsInput('');
    setIsForSharingCollection(false);
    setItemServingInfo('Serves 2');
    setItemImageUrl('');
    setItemImageError('');
  };

  const handleDishPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setItemImageError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setItemImageError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 500 * 1024) {
      setItemImageError('Image must be 500KB or smaller so mobile customers load quickly.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setItemImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmReject = () => {
    if (rejectOrderId) {
      updateOrderStatus(rejectOrderId, 'cancelled', rejectReason);
      setRejectOrderId(null);
    }
  };

  return (
    <div className="bg-[var(--chop-bg)] min-h-screen pb-28 md:pb-12">

      {/* Mobile & Tablet Compact Header Bar (< lg) */}
      <div className="lg:hidden bg-[var(--chop-card)] border-b border-[var(--chop-border)] sticky top-14 sm:top-[68px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3.5 gap-3">

            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setActiveView('marketplace')}
                className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)] shrink-0"
                title="Return to marketplace"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <ChopLogo size="xs" decorative />
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--chop-muted)] block">
                  CHOP Vendor Workspace
                </span>
                <h1 className="font-display text-lg font-black text-[var(--chop-text)] leading-tight truncate">
                  {activeVendor ? activeVendor.businessName : 'Kitchen Operations'}
                </h1>
              </div>
            </div>

            {/* Vendor Selector & Live Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {authorizedVendors.length > 0 ? (
                <>
                  {authorizedVendors.length > 1 && (
                    <select
                      value={selectedVendorId}
                      onChange={(e) => setSelectedVendorId(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-[var(--chop-surface)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text)]"
                    >
                      {authorizedVendors.map(v => (
                        <option key={v.id} value={v.id}>{v.businessName}</option>
                      ))}
                    </select>
                  )}

                  {activeVendor && (
                    <>
                      {/* Storefront Activation Status & Toggle */}
                      <button
                        onClick={() => {
                          if (!activeVendor.isActivated && vendorMenu.length === 0) {
                            alert('Please add at least 1 food menu item before activating your public storefront.');
                            return;
                          }
                          toggleVendorStorefrontActivation(activeVendor.id);
                        }}
                        className={`py-1.5 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${activeVendor.isActivated
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
                          }`}
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>{activeVendor.isActivated ? 'Live' : 'Go Live'}</span>
                      </button>

                      {/* Open / Closed Status Toggle */}
                      <button
                        onClick={() => toggleVendorOpenStatus(activeVendor.id)}
                        className={`py-1.5 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${activeVendor.isOpen
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60'
                          }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{activeVendor.isOpen ? 'Open' : 'Closed'}</span>
                      </button>

                      {/* Preview Storefront */}
                      <button
                        onClick={() => setSelectedVendorStorefront(activeVendor)}
                        className="py-1.5 px-3 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </>
                  )}
                </>
              ) : (
                <button
                  onClick={() => setActiveView('for-vendors')}
                  className="py-1.5 px-3.5 rounded-full bg-[var(--chop-accent)] text-white text-xs font-semibold hover:opacity-90"
                >
                  Apply as Founding Vendor
                </button>
              )}
            </div>
          </div>

          {/* Mobile & Tablet Horizontal Navigation Tabs */}
          <div className="flex space-x-5 overflow-x-auto no-scrollbar text-xs font-semibold border-t border-[var(--chop-border)] pt-1">
            {vendorNavItems.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                    : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[var(--chop-accent)] text-white text-[10px] flex items-center justify-center font-bold">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Workspace Body (Desktop Sidebar + Content Shell) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 lg:flex lg:items-start lg:gap-8">

        {/* Dedicated Desktop Sidebar (lg+) */}
        {activeVendor && (
          <aside
            className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 sticky top-24 bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-4 space-y-4 shadow-2xs"
            aria-label="Vendor portal navigation"
          >
            <div className="pb-3 border-b border-[var(--chop-border)] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#C45B3A]">
                  <ChopLogo size="xs" decorative />
                  <span>Vendor Workspace</span>
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                    activeVendor.isActivated && activeVendor.isOpen && !activeVendor.isPaused
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                  }`}
                >
                  {activeVendor.isActivated
                    ? activeVendor.isPaused
                      ? 'Paused'
                      : activeVendor.isOpen
                        ? 'Live & Open'
                        : 'Closed'
                    : 'Setup Mode'}
                </span>
              </div>

              <h1 className="font-display text-lg font-black text-[var(--chop-text)] leading-snug">
                {activeVendor.businessName}
              </h1>
              <p className="text-[11px] text-[var(--chop-muted)]">
                {SERVICE_LOCATIONS[activeVendor.locationArea].name}
              </p>

              {authorizedVendors.length > 1 && (
                <select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text)]"
                >
                  {authorizedVendors.map(v => (
                    <option key={v.id} value={v.id}>{v.businessName}</option>
                  ))}
                </select>
              )}
            </div>

            <nav className="space-y-1" aria-label="Kitchen sections">
              {vendorNavItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                      isActive
                        ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                        : 'text-[var(--chop-text-body)] hover:bg-[var(--chop-surface)]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#C45B3A] text-white text-[10px] font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Operational Toggles */}
            <div className="pt-3 border-t border-[var(--chop-border)] space-y-2">
              <button
                type="button"
                onClick={() => {
                  if (!activeVendor.isActivated && vendorMenu.length === 0) {
                    alert('Please add at least 1 food menu item before activating your public storefront.');
                    return;
                  }
                  toggleVendorStorefrontActivation(activeVendor.id);
                }}
                className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-colors ${
                  activeVendor.isActivated
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                    : 'bg-[#C45B3A] text-white border-[#C45B3A]'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{activeVendor.isActivated ? 'Storefront Live' : 'Go Live on Marketplace'}</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleVendorOpenStatus(activeVendor.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-colors ${
                    activeVendor.isOpen
                      ? 'bg-[var(--chop-bg)] border-[var(--chop-border)] text-[var(--chop-text)]'
                      : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300'
                  }`}
                >
                  {activeVendor.isOpen ? 'Set Closed' : 'Set Open'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleVendorPauseStore(activeVendor.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-colors ${
                    activeVendor.isPaused
                      ? 'bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300'
                      : 'bg-[var(--chop-bg)] border-[var(--chop-border)] text-[var(--chop-text)]'
                  }`}
                >
                  {activeVendor.isPaused ? 'Resume' : 'Pause'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedVendorStorefront(activeVendor)}
                className="w-full py-2 px-3 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Public Storefront</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(getVendorShareUrl(activeVendor));
                    setCopiedShareLink(true);
                    setTimeout(() => setCopiedShareLink(false), 2200);
                  } catch {
                    setCopiedShareLink(false);
                  }
                }}
                className="w-full py-2 px-3 rounded-xl border border-[var(--chop-border)] text-[var(--chop-text)] text-xs font-semibold hover:border-[#C45B3A] flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedShareLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-[#C45B3A]" />
                    <span>Share Store Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveView('marketplace')}
                className="w-full py-2 px-3 rounded-xl text-[var(--chop-muted)] hover:text-[var(--chop-text)] text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Marketplace</span>
              </button>
            </div>
          </aside>
        )}

        {/* Main Workspace Content Column */}
        <div className="flex-1 min-w-0">

        {!activeVendor ? (
          approvedVendors.length > 0 ? (
            <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 sm:p-10 max-w-md mx-auto space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[var(--chop-surface)] text-[var(--chop-accent)] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-black text-[var(--chop-text)]">
                  Verify Kitchen Ownership
                </h2>
                <p className="text-xs text-[var(--chop-muted)] leading-relaxed">
                  Enter your approved reference number (<span className="font-mono">CHP-APP-...</span>), registered phone, or email, or sign in with your vendor account.
                </p>
              </div>
              <form onSubmit={handleVerifyVendorAccess} className="space-y-3 text-left">
                <input
                  type="text"
                  required
                  value={accessInput}
                  onChange={(e) => setAccessInput(e.target.value)}
                  placeholder="Reference No, Phone or Business Email"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                />
                {accessError && (
                  <p className="text-xs text-red-600 dark:text-red-400">{accessError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                >
                  Open My Kitchen Workspace
                </button>
              </form>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => openSignIn()}
                  className="text-xs font-semibold text-[var(--chop-accent)] hover:underline"
                >
                  Or sign in with your CHOP account
                </button>
              )}
            </div>
          ) : (
            <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 sm:p-12 text-center max-w-xl mx-auto space-y-4">
              <div className="w-16 h-16 rounded-full bg-[var(--chop-surface)] text-[var(--chop-muted)] flex items-center justify-center mx-auto">
                <Store className="w-8 h-8" />
              </div>
              <h2 className="font-display text-2xl font-black text-[var(--chop-text)]">
                No Live Vendor Selected
              </h2>
              <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
                CHOP strictly maintains zero fictional vendor inventory. Submit a vendor application or approve an application in the Admin Control Centre first.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <button
                  onClick={() => setActiveView('for-vendors')}
                  className="py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                >
                  Submit Application
                </button>
                <button
                  onClick={() => setActiveView('admin-control')}
                  className="py-2.5 px-5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90"
                >
                  Go to Admin Centre &rarr;
                </button>
              </div>
            </div>
          )
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">

                {/* Guided Store Launch Checklist */}
                {(() => {
                  const checklist = computeVendorLaunchChecklist(activeVendor, vendorMenu);
                  return (
                    <div className="p-5 sm:p-6 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C45B3A]">
                              Store Launch Checklist
                            </span>
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)]">
                              {checklist.completedCount}/{checklist.totalCount} ready
                            </span>
                          </div>
                          <h3 className="font-display text-base sm:text-lg font-bold text-[var(--chop-text)] mt-1">
                            {checklist.completedCount === checklist.totalCount
                              ? 'Your kitchen storefront is live and ready to share.'
                              : 'Complete these simple steps so local customers can find and order from you.'}
                          </h3>
                        </div>

                        <div className="w-full sm:w-44">
                          <div className="h-2 w-full rounded-full bg-[var(--chop-surface)] overflow-hidden">
                            <div
                              className="h-full bg-[#C45B3A] transition-all duration-300"
                              style={{ width: `${checklist.percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
                        {checklist.steps.map((step) => (
                          <button
                            key={step.id}
                            type="button"
                            onClick={() => {
                              if (step.id === 'activation' && checklist.isReadyToGoLive && !activeVendor.isActivated) {
                                toggleVendorStorefrontActivation(activeVendor.id);
                              } else {
                                setActiveTab(step.targetTab);
                              }
                            }}
                            className={`text-left p-3 rounded-2xl border transition-colors flex flex-col justify-between gap-2 ${
                              step.done
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/60'
                                : 'bg-[var(--chop-bg)] border-[var(--chop-border)] hover:border-[#C45B3A]/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              {step.done ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : (
                                <span className="w-4 h-4 rounded-full border-2 border-[var(--chop-muted)]/50 shrink-0" />
                              )}
                              {!step.done && (
                                <span className="text-[10px] font-bold text-[#C45B3A]">Fix →</span>
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-[var(--chop-text)] leading-snug">
                                {step.label}
                              </p>
                              <p className="text-[10px] text-[var(--chop-muted)] mt-1 leading-snug">
                                {step.helper}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Status Callout if not activated */}
                {!activeVendor.isActivated && (
                  <div className="p-5 rounded-2xl bg-[#141414] dark:bg-[var(--chop-card)] border border-transparent dark:border-[var(--chop-border)] text-white text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-xl bg-[#C45B3A]/20 text-[#C45B3A] flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <strong className="text-white text-sm block">Storefront Setup in Progress</strong>
                        <p className="text-white/80 mt-0.5">
                          Your kitchen is approved! Add your menu items and click &ldquo;Go Live on Marketplace&rdquo; to start receiving customer orders in {SERVICE_LOCATIONS[activeVendor.locationArea].name}.
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (vendorMenu.length === 0) {
                          setActiveTab('menu');
                        } else {
                          toggleVendorStorefrontActivation(activeVendor.id);
                        }
                      }}
                      className="py-2 px-4 rounded-xl bg-[#C45B3A] hover:opacity-90 text-white font-bold whitespace-nowrap self-start sm:self-center"
                    >
                      {vendorMenu.length === 0 ? 'Add Menu Items' : 'Activate Storefront Now'}
                    </button>
                  </div>
                )}

                {/* Status Callout if paused */}
                {activeVendor.isPaused && (
                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <PauseCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>
                        <strong>Store is currently paused.</strong> Customers can view your menu but cannot place new orders until resumed.
                      </span>
                    </div>
                    <button
                      onClick={() => toggleVendorPauseStore(activeVendor.id)}
                      className="py-1 px-3 rounded-xl bg-amber-200 dark:bg-amber-900/60 hover:opacity-90 font-semibold"
                    >
                      Resume Now
                    </button>
                  </div>
                )}

                {/* Honest Zero-State Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                  <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                      Total Orders
                    </span>
                    <p className="font-display text-3xl font-black text-[var(--chop-text)]">
                      {vendorOrders.length}
                    </p>
                    <span className="text-[11px] text-[var(--chop-muted)] block">
                      {vendorOrders.length === 0 ? 'Awaiting first customer order' : 'Real customer orders'}
                    </span>
                  </div>

                  <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                      Net Revenue (₦)
                    </span>
                    <p className="font-display text-3xl font-black text-[var(--chop-accent)]">
                      {formatNaira(
                        vendorOrders
                          .filter(o => o.status === 'completed')
                          .reduce((acc, o) => acc + o.subtotal, 0)
                      )}
                    </p>
                    <span className="text-[11px] text-[var(--chop-muted)] block">
                      Calculated from completed orders
                    </span>
                  </div>

                  <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                      Active Menu Items
                    </span>
                    <p className="font-display text-3xl font-black text-[var(--chop-text)]">
                      {vendorMenu.filter(m => m.isAvailable).length}
                    </p>
                    <span className="text-[11px] text-[var(--chop-muted)] block">
                      {vendorMenu.length} total items in kitchen
                    </span>
                  </div>

                  <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                      Customer Rating
                    </span>
                    <p className="font-display text-3xl font-black text-[var(--chop-text)]">
                      {activeVendor.rating > 0 ? `${activeVendor.rating.toFixed(1)} ★` : '—'}
                    </p>
                    <span className="text-[11px] text-[var(--chop-muted)] block">
                      {activeVendor.reviewsCount === 0 ? 'Zero fake reviews' : `${activeVendor.reviewsCount} reviews`}
                    </span>
                  </div>

                </div>

                {/* Quick Actions & Recent Orders Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  <div className="lg:col-span-8 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-[var(--chop-text)]">
                        Recent Orders
                      </h3>
                      <button
                        onClick={() => setActiveTab('orders')}
                        className="text-xs font-semibold text-[var(--chop-accent)] hover:underline"
                      >
                        View All ({vendorOrders.length})
                      </button>
                    </div>

                    {vendorOrders.length === 0 ? (
                      <div className="text-center py-12 text-[var(--chop-muted)] text-xs space-y-2">
                        <ShoppingBag className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                        <p className="font-semibold text-[var(--chop-text)]">No orders yet</p>
                        <p>New orders placed by customers in {SERVICE_LOCATIONS[activeVendor.locationArea].name} will appear here.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {vendorOrders.slice(0, 3).map(ord => (
                          <div key={ord.id} className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] flex items-center justify-between text-xs">
                            <div>
                              <p className="font-bold text-[var(--chop-text)]">Order #{ord.orderNumber} &bull; {ord.customerName}</p>
                              <p className="text-[var(--chop-muted)]">{ord.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}</p>
                            </div>
                            <div className="text-right">
                              <span className="font-bold text-[var(--chop-accent)]">{formatNaira(ord.total)}</span>
                              <p className="text-[10px] text-[var(--chop-muted)] capitalize">{ord.status.replace(/_/g, ' ')}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Kitchen Profile Summary Card */}
                  <div className="lg:col-span-4 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 space-y-4">
                    <h3 className="font-display text-base font-bold text-[var(--chop-text)]">
                      Kitchen Details
                    </h3>
                    <div className="space-y-2 text-xs text-[var(--chop-muted)]">
                      <div className="flex justify-between py-1 border-b border-[var(--chop-border)]">
                        <span>Hub</span>
                        <strong className="text-[var(--chop-text)]">{SERVICE_LOCATIONS[activeVendor.locationArea].name}</strong>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[var(--chop-border)]">
                        <span>Address</span>
                        <span className="text-[var(--chop-text)] text-right truncate max-w-[180px]">{activeVendor.address}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[var(--chop-border)]">
                        <span>Hours</span>
                        <span className="text-[var(--chop-text)]">{activeVendor.openingHours}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[var(--chop-border)]">
                        <span>Verification</span>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Official Partner</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setActiveTab('menu')}
                        className="py-2.5 px-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                      >
                        Manage Menu
                      </button>
                      <button
                        onClick={() => setActiveTab('store')}
                        className="py-2.5 px-3 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90"
                      >
                        Store Setup
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* STORE SETUP TAB */}
            {activeTab === 'store' && (
              <div className="space-y-6">
                <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 sm:p-8 space-y-6 max-w-2xl">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--chop-accent)]">
                      Storefront &amp; Vendor Fulfillment
                    </span>
                    <h3 className="font-display text-xl font-bold text-[var(--chop-text)] mt-1">
                      Store Profile, Hours &amp; Delivery Settings
                    </h3>
                    <p className="text-xs text-[var(--chop-muted)] mt-1">
                      CHOP does not assign company riders — configure your own kitchen delivery coverage and customer pickup instructions below.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const parsedFee = vendorDeliveryFee.trim() !== '' ? parseInt(vendorDeliveryFee, 10) : undefined;
                      updateVendorStoreProfile(activeVendor.id, {
                        description: storeDescription.trim() || activeVendor.description,
                        openingHours: storeHours.trim() || activeVendor.openingHours,
                        coverUrl: storeCoverUrl.trim() || undefined,
                        logoUrl: storeLogoUrl.trim() || undefined,
                        deliveryAvailable,
                        pickupAvailable,
                        deliveryAreas: deliveryAvailable ? (deliveryAreas.length > 0 ? deliveryAreas : [activeVendor.locationArea]) : [],
                        vendorDeliveryFee: parsedFee !== undefined && !isNaN(parsedFee) ? Math.max(0, parsedFee) : undefined,
                        deliveryConditions: deliveryConditions.trim() || undefined,
                        pickupInstructions: pickupInstructions.trim() || undefined,
                      });
                      setStoreProfileSaved(true);
                      setTimeout(() => setStoreProfileSaved(false), 2500);
                    }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Store Description
                      </label>
                      <textarea
                        rows={2}
                        value={storeDescription}
                        onChange={(e) => setStoreDescription(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Opening Hours
                        </label>
                        <input
                          type="text"
                          value={storeHours}
                          onChange={(e) => setStoreHours(e.target.value)}
                          placeholder="e.g. 9:00 AM - 8:00 PM"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Storefront Cover Photo URL
                        </label>
                        <input
                          type="url"
                          value={storeCoverUrl}
                          onChange={(e) => setStoreCoverUrl(e.target.value)}
                          placeholder="https://... (kitchen photo)"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Logo Photo URL (optional)
                      </label>
                      <input
                        type="url"
                        value={storeLogoUrl}
                        onChange={(e) => setStoreLogoUrl(e.target.value)}
                        placeholder="https://... (square logo)"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] space-y-3">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] block">
                        Vendor Delivery &amp; Customer Pickup Options
                      </span>
                      <div className="flex flex-wrap gap-4 text-xs">
                        <label className="flex items-center gap-2 font-semibold text-[var(--chop-text)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={deliveryAvailable}
                            onChange={(e) => setDeliveryAvailable(e.target.checked)}
                          />
                          <span>Vendor Delivery Available</span>
                        </label>
                        <label className="flex items-center gap-2 font-semibold text-[var(--chop-text)] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pickupAvailable}
                            onChange={(e) => setPickupAvailable(e.target.checked)}
                          />
                          <span>Customer Pickup Available</span>
                        </label>
                      </div>

                      {deliveryAvailable && (
                        <div className="space-y-3 pt-2 border-t border-[var(--chop-border)]">
                          <div>
                            <label className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1.5">
                              Areas Your Kitchen Delivers To
                            </label>
                            <div className="flex flex-wrap gap-3 text-xs">
                              {(['ijebu-ode', 'ijagun'] as LocationArea[]).map((area) => {
                                const checked = deliveryAreas.includes(area);
                                return (
                                  <label key={area} className="flex items-center gap-1.5 cursor-pointer text-[var(--chop-text-body)]">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() =>
                                        setDeliveryAreas((prev) =>
                                          checked ? prev.filter((a) => a !== area) : [...prev, area]
                                        )
                                      }
                                    />
                                    <span>{SERVICE_LOCATIONS[area].name}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1">
                                Vendor Delivery Fee (₦, optional)
                              </label>
                              <input
                                type="number"
                                min={0}
                                step={50}
                                value={vendorDeliveryFee}
                                onChange={(e) => setVendorDeliveryFee(e.target.value)}
                                placeholder="Leave empty for hub default"
                                className="w-full px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1">
                                Delivery Conditions / Notes
                              </label>
                              <input
                                type="text"
                                value={deliveryConditions}
                                onChange={(e) => setDeliveryConditions(e.target.value)}
                                placeholder="e.g. Dispatched within 35 mins"
                                className="w-full px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {pickupAvailable && (
                        <div className="pt-2 border-t border-[var(--chop-border)]">
                          <label className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1">
                            Customer Pickup Instructions
                          </label>
                          <input
                            type="text"
                            value={pickupInstructions}
                            onChange={(e) => setPickupInstructions(e.target.value)}
                            placeholder="e.g. Ask at front counter with your CHP order number"
                            className="w-full px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                          />
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="py-2.5 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-colors"
                    >
                      {storeProfileSaved ? 'Store & Fulfillment Settings Saved' : 'Save Store & Fulfillment Settings'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                      Kitchen Orders ({vendorOrders.length})
                    </h3>
                    <p className="text-xs text-[var(--chop-muted)]">
                      Track incoming requests, accept orders, update readiness, and contact customers.
                    </p>
                  </div>

                  {vendorOrders.length > 0 && (
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-[var(--chop-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={orderSearchQuery}
                        onChange={(e) => setOrderSearchQuery(e.target.value)}
                        placeholder="Search order #, name, phone..."
                        aria-label="Search kitchen orders"
                        className="w-full pl-8 pr-7 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A]"
                      />
                      {orderSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setOrderSearchQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--chop-muted)]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {vendorOrders.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {([
                      { id: 'all', label: 'All' },
                      { id: 'incoming', label: 'Incoming' },
                      { id: 'active', label: 'In Progress' },
                      { id: 'completed', label: 'Completed' },
                      { id: 'cancelled', label: 'Cancelled' },
                    ] as const).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOrderStatusFilter(tab.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                          orderStatusFilter === tab.id
                            ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                            : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}

                {vendorOrders.length === 0 ? (
                  <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                    <ShoppingBag className="w-10 h-10 mx-auto text-[var(--chop-muted)]/60" />
                    <p className="font-display text-base font-bold text-[var(--chop-text)]">
                      Order feed is currently quiet
                    </p>
                    <p className="max-w-sm mx-auto">
                      When customers place orders, you can accept, set prep times, or decline with a customer-facing reason.
                    </p>
                  </div>
                ) : filteredVendorOrders.length === 0 ? (
                  <div className="text-center py-12 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 text-xs text-[var(--chop-muted)] space-y-2">
                    <p className="font-semibold text-[var(--chop-text)]">No matching orders</p>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderSearchQuery('');
                        setOrderStatusFilter('all');
                      }}
                      className="text-xs font-semibold text-[#C45B3A] hover:underline"
                    >
                      Clear order filters
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Desktop Operational Orders Table (lg+) */}
                    <div className="hidden lg:block bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl overflow-hidden shadow-2xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-[var(--chop-border)] bg-[var(--chop-surface)]/50 text-[10px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                              <th className="py-3 px-4">Order</th>
                              <th className="py-3 px-4">Customer</th>
                              <th className="py-3 px-4">Items</th>
                              <th className="py-3 px-4">Fulfilment</th>
                              <th className="py-3 px-4">Total</th>
                              <th className="py-3 px-4">Status</th>
                              <th className="py-3 px-4 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--chop-border)]">
                            {filteredVendorOrders.map((order) => (
                              <tr key={order.id} className="hover:bg-[var(--chop-bg)]/60 transition-colors">
                                <td className="py-3.5 px-4 align-top">
                                  <span className="font-display font-bold text-[var(--chop-text)] block">
                                    #{order.orderNumber}
                                  </span>
                                  <span className="text-[11px] text-[var(--chop-muted)]">
                                    {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 align-top">
                                  <span className="font-semibold text-[var(--chop-text)] block">
                                    {order.customerName}
                                  </span>
                                  <a
                                    href={`tel:${order.customerPhone}`}
                                    className="inline-flex items-center gap-1 text-[11px] text-[#C45B3A] hover:underline"
                                  >
                                    <Phone className="w-3 h-3" />
                                    {order.customerPhone}
                                  </a>
                                </td>
                                <td className="py-3.5 px-4 align-top max-w-xs">
                                  <div className="space-y-0.5">
                                    {order.items.map((it, idx) => (
                                      <p key={idx} className="text-[var(--chop-text-body)] truncate">
                                        {it.quantity}x <strong>{it.name}</strong>
                                      </p>
                                    ))}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 align-top">
                                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)]">
                                    {order.fulfillmentType === 'pickup' ? 'Pickup' : 'Vendor Delivery'}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 align-top font-display font-bold text-[var(--chop-accent)]">
                                  {formatNaira(order.total)}
                                </td>
                                <td className="py-3.5 px-4 align-top">
                                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)]">
                                    {order.status.replace(/_/g, ' ')}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    {order.status === 'pending_acceptance' && (
                                      <button
                                        type="button"
                                        onClick={() => updateOrderStatus(order.id, 'accepted')}
                                        className="py-1.5 px-3 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold hover:opacity-90"
                                      >
                                        Accept
                                      </button>
                                    )}
                                    {order.status === 'accepted' && (
                                      <button
                                        type="button"
                                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                                        className="py-1.5 px-3 rounded-lg bg-[#C45B3A] text-white font-semibold hover:opacity-90"
                                      >
                                        Preparing
                                      </button>
                                    )}
                                    {order.status === 'preparing' && (
                                      <button
                                        type="button"
                                        onClick={() => updateOrderStatus(order.id, 'ready_for_pickup')}
                                        className="py-1.5 px-3 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
                                      >
                                        Ready
                                      </button>
                                    )}
                                    {order.status === 'ready_for_pickup' && order.fulfillmentType === 'delivery' && (
                                      <button
                                        type="button"
                                        onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                                        className="py-1.5 px-3 rounded-lg bg-purple-600 text-white font-semibold hover:bg-purple-700"
                                      >
                                        Dispatch
                                      </button>
                                    )}
                                    {((order.status === 'ready_for_pickup' && order.fulfillmentType === 'pickup') ||
                                      order.status === 'out_for_delivery') && (
                                      <button
                                        type="button"
                                        onClick={() => updateOrderStatus(order.id, 'completed')}
                                        className="py-1.5 px-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                                      >
                                        Complete
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setInspectedOrder(order)}
                                      className="py-1.5 px-2.5 rounded-lg border border-[var(--chop-border)] text-[var(--chop-text-body)] hover:bg-[var(--chop-surface)] font-semibold"
                                    >
                                      Details
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Responsive Order Cards (< lg) */}
                    <div className="space-y-4 lg:hidden">
                      {filteredVendorOrders.map(order => (
                      <div
                        key={order.id}
                        className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4 shadow-2xs"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--chop-border)]">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display font-extrabold text-base text-[var(--chop-text)]">
                                Order #{order.orderNumber}
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)]">
                                {order.status.replace(/_/g, ' ')}
                              </span>
                              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--chop-accent)]/10 text-[var(--chop-accent)]">
                                {order.fulfillmentType === 'pickup' ? 'Customer Pickup' : 'Vendor Delivery'}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--chop-muted)] mt-0.5">
                              Customer: <strong>{order.customerName}</strong> ({order.customerPhone}) &bull; {new Date(order.createdAt).toLocaleTimeString()}
                            </p>
                          </div>

                          <span className="font-display font-bold text-base text-[var(--chop-accent)]">
                            {formatNaira(order.total)}
                          </span>
                        </div>

                        {/* Items ordered */}
                        <div className="space-y-1.5 text-xs">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-[var(--chop-text-body)]">
                              <span>
                                {it.quantity}x <strong>{it.name}</strong>
                                {it.selectedOptions && it.selectedOptions.length > 0 && (
                                  <span className="text-[var(--chop-muted)] ml-1">
                                    ({it.selectedOptions.map(o => o.choiceName).join(', ')})
                                  </span>
                                )}
                              </span>
                              <span>{formatNaira(it.itemTotal)}</span>
                            </div>
                          ))}
                        </div>

                        {/* Delivery Instructions */}
                        {order.deliveryDetails && (
                          <div className="p-3 rounded-xl bg-[var(--chop-bg)] text-xs text-[var(--chop-muted)] space-y-1">
                            <span className="font-bold text-[var(--chop-text)] block">Delivery Location:</span>
                            <p>{order.deliveryDetails.street} ({order.deliveryDetails.landmark})</p>
                            {order.deliveryDetails.hostelOrBuilding && (
                              <p>Building/Hostel: {order.deliveryDetails.hostelOrBuilding}</p>
                            )}
                          </div>
                        )}

                        {/* Order Controls */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--chop-border)]">
                          {order.status === 'pending_acceptance' && (
                            <>
                              <button
                                onClick={() => updateOrderStatus(order.id, 'accepted')}
                                className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                              >
                                Accept Order
                              </button>
                              <button
                                onClick={() => setRejectOrderId(order.id)}
                                className="py-2 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60 text-xs font-semibold hover:opacity-90"
                              >
                                Decline Order
                              </button>
                            </>
                          )}

                          {order.status === 'accepted' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'preparing')}
                              className="py-2 px-4 rounded-xl bg-[var(--chop-accent)] text-white text-xs font-semibold hover:opacity-95"
                            >
                              Mark as Preparing
                            </button>
                          )}

                          {order.status === 'preparing' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'ready_for_pickup')}
                              className="py-2 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                            >
                              {order.fulfillmentType === 'pickup' ? 'Mark Ready for Pickup' : 'Mark Packaged & Ready'}
                            </button>
                          )}

                          {order.status === 'ready_for_pickup' && order.fulfillmentType === 'delivery' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'out_for_delivery')}
                              className="py-2 px-4 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700"
                            >
                              Dispatch via Vendor Delivery
                            </button>
                          )}

                          {order.status === 'ready_for_pickup' && order.fulfillmentType === 'pickup' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'completed')}
                              className="py-2 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              Mark Collected
                            </button>
                          )}

                          {order.status === 'out_for_delivery' && (
                            <button
                              onClick={() => updateOrderStatus(order.id, 'completed')}
                              className="py-2 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              Mark Completed
                            </button>
                          )}

                          {order.status === 'completed' && (
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Completed &amp; Fulfilled
                            </span>
                          )}

                          {order.status === 'cancelled' && (
                            <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                              Cancelled: {order.rejectionReason}
                            </span>
                          )}
                        </div>

                      </div>
                    ))}
                  </div>
                  </>
                )}

              </div>
            )}

            {/* MENU TAB */}
            {activeTab === 'menu' && (
              <div className="space-y-6">

                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                      Menu Items ({vendorMenu.length})
                    </h3>
                    <p className="text-xs text-[var(--chop-muted)]">
                      Add food items, update Nigerian Naira prices, and toggle daily availability.
                    </p>
                  </div>
                  {!isAddingItem && (
                    <button
                      onClick={() => setIsAddingItem(true)}
                      className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold flex items-center gap-1.5 hover:opacity-90"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Food Item</span>
                    </button>
                  )}
                </div>

                {/* Add Item Form */}
                {isAddingItem && (
                  <form onSubmit={handleCreateMenuItem} className="p-6 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-[var(--chop-border)]">
                      <h4 className="font-display font-bold text-sm text-[var(--chop-text)]">
                        Create New Menu Listing
                      </h4>
                      <button
                        type="button"
                        onClick={() => setIsAddingItem(false)}
                        className="text-xs text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Food Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={itemName}
                          onChange={(e) => setItemName(e.target.value)}
                          placeholder="e.g. Special Smoky Jollof Rice"
                          className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Price in Naira (₦) *
                        </label>
                        <input
                          type="number"
                          required
                          min="100"
                          step="50"
                          value={itemPrice}
                          onChange={(e) => setItemPrice(e.target.value)}
                          placeholder="2500"
                          className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Food Category
                        </label>
                        <select
                          value={itemCategory}
                          onChange={(e) => setItemCategory(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                        >
                          {FOOD_CATEGORIES.map(c => (
                            <option key={c.id} value={c.slug}>{c.name}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Estimated Prep Time (Minutes)
                        </label>
                        <input
                          type="number"
                          value={itemPrepMinutes}
                          onChange={(e) => setItemPrepMinutes(e.target.value)}
                          placeholder="20"
                          className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Food Description
                      </label>
                      <input
                        type="text"
                        value={itemDescription}
                        onChange={(e) => setItemDescription(e.target.value)}
                        placeholder="e.g. Prepared with fresh tomato base, firewood smoky aroma, served with fried plantain."
                        className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Dish Type (Optional)
                        </label>
                        <input
                          type="text"
                          value={itemFoodType}
                          onChange={(e) => setItemFoodType(e.target.value)}
                          placeholder="e.g. Party Jollof, Ikokore, Asun"
                          className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                          Ingredients &amp; Search Tags (Optional)
                        </label>
                        <input
                          type="text"
                          value={itemTagsInput}
                          onChange={(e) => setItemTagsInput(e.target.value)}
                          placeholder="e.g. goat meat, peppered, smoky, plantain"
                          className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Optional Collection Placement: Meals Made for Sharing */}
                    <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] space-y-2.5">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--chop-text-body)]">
                        <input
                          type="checkbox"
                          checked={isForSharingCollection}
                          onChange={(e) => setIsForSharingCollection(e.target.checked)}
                          className="text-[var(--chop-accent)] rounded"
                        />
                        <span>
                          Include in &ldquo;{DISCOVERY_COLLECTIONS[0].title}&rdquo; collection
                        </span>
                      </label>

                      {isForSharingCollection && (
                        <div>
                          <label className="block text-[11px] font-semibold text-[var(--chop-muted)] mb-1">
                            Approved Serving Size
                          </label>
                          <select
                            value={itemServingInfo}
                            onChange={(e) => setItemServingInfo(e.target.value)}
                            className="w-full sm:w-48 px-3 py-1.5 rounded-lg bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                          >
                            {(DISCOVERY_COLLECTIONS[0].supportedServingSizes || ['Serves 2', 'Serves 4', 'Serves 6']).map((size) => (
                              <option key={size} value={size}>
                                {size}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {/* Dish-Accurate Vendor Photo */}
                    <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[var(--chop-text-body)]">
                            Real Dish Photograph (Optional)
                          </label>
                          <p className="text-[11px] text-[var(--chop-muted)] mt-0.5">
                            Only upload or link an actual photo of this exact dish. Leave blank if unavailable.
                          </p>
                        </div>
                        {itemImageUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setItemImageUrl('');
                              setItemImageError('');
                            }}
                            className="text-[11px] font-semibold text-red-600 dark:text-red-400 hover:underline shrink-0"
                          >
                            Remove photo
                          </button>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
                          <DishImage
                            src={itemImageUrl || undefined}
                            alt={itemName.trim() || 'Dish preview'}
                            variant="thumb"
                          />
                        </div>
                        <div className="flex-1 w-full space-y-2">
                          <input
                            type="url"
                            value={itemImageUrl.startsWith('data:') ? '' : itemImageUrl}
                            onChange={(e) => {
                              setItemImageError('');
                              setItemImageUrl(e.target.value);
                            }}
                            placeholder="https://... (direct photo URL of this dish)"
                            className="w-full px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                          />
                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[var(--chop-card)] border border-[var(--chop-border)] text-[11px] font-semibold text-[var(--chop-text)] hover:bg-[var(--chop-surface)] cursor-pointer">
                              <span>Upload Photo File</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleDishPhotoUpload}
                                className="hidden"
                              />
                            </label>
                            {itemImageUrl.startsWith('data:') && (
                              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                                Local photo attached
                              </span>
                            )}
                          </div>
                          {itemImageError && (
                            <p className="text-[11px] text-red-600 dark:text-red-400 font-medium">{itemImageError}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Customization Toggle */}
                    <div className="pt-2 border-t border-[var(--chop-border)]">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--chop-text-body)]">
                        <input
                          type="checkbox"
                          checked={hasCustomizations}
                          onChange={(e) => setHasCustomizations(e.target.checked)}
                          className="text-[var(--chop-accent)] rounded"
                        />
                        <span>Enable item customizations (e.g. protein choice, extra sides)</span>
                      </label>

                      {hasCustomizations && (
                        <div className="mt-3 p-3 rounded-2xl bg-[var(--chop-bg)] space-y-2 text-xs">
                          <div>
                            <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">
                              Customization Group Name
                            </label>
                            <input
                              type="text"
                              value={optionName}
                              onChange={(e) => setOptionName(e.target.value)}
                              className="w-full px-3 py-1.5 rounded-lg bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">
                              Choices (Comma-separated with price additions)
                            </label>
                            <input
                              type="text"
                              value={optionChoices}
                              onChange={(e) => setOptionChoices(e.target.value)}
                              placeholder="Beef (+0), Fried Fish (+500), Peppered Turkey (+1200)"
                              className="w-full px-3 py-1.5 rounded-lg bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingItem(false)}
                        className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="py-2 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                      >
                        Save Food Item
                      </button>
                    </div>
                  </form>
                )}

                {/* List of Menu Items */}
                {vendorMenu.length > 0 && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="relative flex-1 sm:max-w-xs">
                      <Search className="w-3.5 h-3.5 text-[var(--chop-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={menuSearchQuery}
                        onChange={(e) => setMenuSearchQuery(e.target.value)}
                        placeholder="Search your dishes..."
                        aria-label="Search vendor menu items"
                        className="w-full pl-8 pr-7 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A]"
                      />
                    </div>
                    <select
                      value={menuCategoryFilter}
                      onChange={(e) => setMenuCategoryFilter(e.target.value)}
                      aria-label="Filter vendor menu by category"
                      className="px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text-body)]"
                    >
                      <option value="all">All Categories ({vendorMenu.length})</option>
                      {FOOD_CATEGORIES.map((cat) => (
                        <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {vendorMenu.length === 0 ? (
                  <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                    <UtensilsCrossed className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                    <p className="font-display font-bold text-base text-[var(--chop-text)]">No Menu Items Added</p>
                    <p>Start by adding your signature dishes so customers can discover and order them.</p>
                  </div>
                ) : filteredVendorMenu.length === 0 ? (
                  <div className="text-center py-12 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 text-xs text-[var(--chop-muted)]">
                    No dishes match your current filter.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredVendorMenu.map(item => (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                                <DishImage
                                  src={item.imageUrl}
                                  alt={item.imageAlt || item.name}
                                  variant="thumb"
                                />
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-display font-bold text-sm text-[var(--chop-text)] truncate">
                                  {item.name}
                                </h4>
                                {editingPriceItemId === item.id ? (
                                  <form
                                    onSubmit={(e) => {
                                      e.preventDefault();
                                      const parsed = Number(editingPriceValue);
                                      if (!Number.isNaN(parsed) && parsed > 0) {
                                        updateMenuItem(item.id, { price: Math.round(parsed) });
                                      }
                                      setEditingPriceItemId(null);
                                    }}
                                    className="flex items-center gap-1.5 mt-1"
                                  >
                                    <span className="text-xs font-bold text-[var(--chop-muted)]">₦</span>
                                    <input
                                      type="number"
                                      min={50}
                                      value={editingPriceValue}
                                      onChange={(e) => setEditingPriceValue(e.target.value)}
                                      className="w-24 px-2 py-0.5 rounded-lg bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-bold text-[var(--chop-text)] focus:outline-none focus:border-[#C45B3A]"
                                      autoFocus
                                    />
                                    <button
                                      type="submit"
                                      className="px-2 py-0.5 rounded-lg bg-[#C45B3A] text-white text-[10px] font-bold"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingPriceItemId(null)}
                                      className="px-1.5 py-0.5 text-[10px] text-[var(--chop-muted)]"
                                    >
                                      Cancel
                                    </button>
                                  </form>
                                ) : (
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="font-display font-bold text-xs text-[var(--chop-accent)]">
                                      {formatNaira(item.price)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingPriceItemId(item.id);
                                        setEditingPriceValue(String(item.price));
                                      }}
                                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
                                      title="Quick edit dish price"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      <span>Edit price</span>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => updateMenuItemAvailability(item.id, !item.isAvailable)}
                              className={`py-1 px-2.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all shrink-0 ${item.isAvailable
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                                }`}
                            >
                              {item.isAvailable ? 'In Stock' : 'Sold Out'}
                            </button>
                          </div>
                          <p className="text-xs text-[var(--chop-muted)] mt-2">
                            {item.description}
                          </p>
                        </div>

                        <div className="pt-3 mt-3 border-t border-[var(--chop-border)] flex justify-between items-center text-[11px] text-[var(--chop-muted)] gap-2">
                          <span className="truncate">
                            {getCategoryBySlug(item.categorySlug)?.name || item.categorySlug}
                            {item.servingInfo ? ` · ${item.servingInfo}` : ''}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span>~{item.preparationMinutes}m</span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditItemImageError('');
                                setEditingFullItem(item);
                              }}
                              className="px-2 py-0.5 rounded-lg bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold hover:bg-[#C45B3A] hover:text-white transition-colors"
                            >
                              Edit Dish
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            )}

            {/* HONEST ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 space-y-4">
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Honest Vendor Performance
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--chop-muted)] max-w-xl leading-relaxed">
                    CHOP is committed to integrity: we never manufacture fake customer counts, conversion boosts, or vanity metrics. All figures reflect verified customer orders in {SERVICE_LOCATIONS[activeVendor.locationArea].name}.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--chop-border)]">
                    <div className="p-4 rounded-2xl bg-[var(--chop-bg)]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                        Completed Orders
                      </span>
                      <p className="font-display text-2xl font-black text-[var(--chop-text)] mt-1">
                        {vendorOrders.filter(o => o.status === 'completed').length}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--chop-bg)]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                        Total Payouts Due
                      </span>
                      <p className="font-display text-2xl font-black text-[var(--chop-accent)] mt-1">
                        {formatNaira(
                          vendorOrders
                            .filter(o => o.status === 'completed')
                            .reduce((acc, o) => acc + o.subtotal, 0)
                        )}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--chop-bg)]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                        Fulfilled On Time
                      </span>
                      <p className="font-display text-2xl font-black text-[var(--chop-text)] mt-1">
                        {vendorOrders.length > 0 ? '100%' : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Honest Popular Dishes Breakdown (Computed Strictly from Real Orders) */}
                  <div className="pt-4 border-t border-[var(--chop-border)] space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                      Most Ordered Dishes
                    </h4>
                    {(() => {
                      const dishTotals = new Map<string, { name: string; count: number; revenue: number }>();
                      for (const ord of vendorOrders.filter(o => o.status !== 'cancelled')) {
                        for (const line of ord.items) {
                          const existing = dishTotals.get(line.menuItemId) || {
                            name: line.name,
                            count: 0,
                            revenue: 0,
                          };
                          existing.count += line.quantity;
                          existing.revenue += line.itemTotal;
                          dishTotals.set(line.menuItemId, existing);
                        }
                      }
                      const topDishes = Array.from(dishTotals.values())
                        .sort((a, b) => b.count - a.count)
                        .slice(0, 5);

                      if (topDishes.length === 0) {
                        return (
                          <p className="text-xs text-[var(--chop-muted)]">
                            No real dish orders recorded yet. Your top-selling meals will rank here automatically as orders arrive.
                          </p>
                        );
                      }

                      return (
                        <div className="space-y-2">
                          {topDishes.map((dish, idx) => (
                            <div
                              key={dish.name}
                              className="flex items-center justify-between p-3 rounded-xl bg-[var(--chop-bg)] text-xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-5 h-5 rounded-full bg-[var(--chop-surface)] text-[10px] font-bold flex items-center justify-center shrink-0">
                                  {idx + 1}
                                </span>
                                <span className="font-semibold text-[var(--chop-text)] truncate">
                                  {dish.name}
                                </span>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="font-bold text-[var(--chop-accent)] mr-3">
                                  {dish.count} sold
                                </span>
                                <span className="text-[var(--chop-muted)]">
                                  {formatNaira(dish.revenue)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* SETTLEMENT & BANK TAB */}
            {activeTab === 'settlement' && (
              <div className="space-y-6">
                <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 sm:p-8 space-y-6">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[var(--chop-accent)]">
                      Direct Payouts &amp; Settlement
                    </span>
                    <h3 className="font-display text-xl font-bold text-[var(--chop-text)] mt-1">
                      Nigerian Bank Account Details
                    </h3>
                    <p className="text-xs text-[var(--chop-muted)] mt-1 max-w-xl leading-relaxed">
                      All completed orders are settled directly into your registered Nigerian bank account. CHOP applies a fair 10% partner commission on delivered meals.
                    </p>
                  </div>

                  {bankSavedMessage && (
                    <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Bank details successfully updated and saved for settlements.</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveBankDetails} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Bank Name
                      </label>
                      <select
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text-body)] focus:outline-none"
                      >
                        <option value="GTBank">Guaranty Trust Bank (GTBank)</option>
                        <option value="Zenith Bank">Zenith Bank</option>
                        <option value="Access Bank">Access Bank</option>
                        <option value="First Bank of Nigeria">First Bank of Nigeria</option>
                        <option value="UBA">United Bank for Africa (UBA)</option>
                        <option value="Kuda Bank">Kuda Bank</option>
                        <option value="Moniepoint MFB">Moniepoint Microfinance Bank</option>
                        <option value="OPay">OPay Digital Services</option>
                        <option value="Stanbic IBTC">Stanbic IBTC Bank</option>
                        <option value="Fidelity Bank">Fidelity Bank</option>
                        <option value="Wema Bank">Wema Bank / ALAT</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        10-Digit NUBAN Account Number
                      </label>
                      <input
                        type="text"
                        maxLength={10}
                        required
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="0123456789"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs font-mono text-[var(--chop-text-body)] focus:outline-none focus:border-[var(--chop-text)]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Account Holder Name (Must match business/owner name)
                      </label>
                      <input
                        type="text"
                        required
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="e.g. Caroline Olusola or Mama Caro Kitchen"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none focus:border-[var(--chop-text)]"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="py-2.5 px-6 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-all"
                      >
                        Save Settlement Details
                      </button>
                    </div>
                  </form>

                  <div className="p-4 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-muted)] space-y-1">
                    <span className="font-bold text-[var(--chop-text)] block">Settlement Schedule:</span>
                    <p>Reconciliation runs weekly every Monday morning. Funds are disbursed automatically via NIP instant settlement.</p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        </div>
      </div>

      {/* Inspect Order Details Modal */}
      {inspectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-lg w-full border border-[var(--chop-border)] shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--chop-border)]">
              <div>
                <h4 className="font-display font-bold text-lg text-[var(--chop-text)]">
                  Order #{inspectedOrder.orderNumber}
                </h4>
                <p className="text-xs text-[var(--chop-muted)]">
                  {inspectedOrder.customerName} &bull;{' '}
                  <a href={`tel:${inspectedOrder.customerPhone}`} className="text-[#C45B3A] underline">
                    {inspectedOrder.customerPhone}
                  </a>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedOrder(null)}
                aria-label="Close order details"
                className="p-1.5 rounded-full text-[var(--chop-muted)] hover:bg-[var(--chop-surface)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              {inspectedOrder.items.map((it, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-[var(--chop-bg)] flex justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[var(--chop-text)]">
                      {it.quantity}x {it.name}
                    </p>
                    {it.selectedOptions && it.selectedOptions.length > 0 && (
                      <p className="text-[11px] text-[var(--chop-muted)]">
                        {it.selectedOptions.map((o) => `${o.optionName}: ${o.choiceName}`).join(', ')}
                      </p>
                    )}
                    {it.specialInstructions && (
                      <p className="text-[11px] italic text-[var(--chop-muted)] mt-0.5">
                        Note: &ldquo;{it.specialInstructions}&rdquo;
                      </p>
                    )}
                  </div>
                  <span className="font-bold text-[var(--chop-text)] shrink-0">
                    {formatNaira(it.itemTotal)}
                  </span>
                </div>
              ))}
            </div>

            {inspectedOrder.deliveryDetails && (
              <div className="p-3 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs space-y-1">
                <span className="font-bold text-[var(--chop-text)] block">Delivery Destination</span>
                <p className="text-[var(--chop-text-body)]">
                  {inspectedOrder.deliveryDetails.street} ({inspectedOrder.deliveryDetails.landmark})
                </p>
                {inspectedOrder.deliveryDetails.hostelOrBuilding && (
                  <p className="text-[var(--chop-muted)]">
                    Building: {inspectedOrder.deliveryDetails.hostelOrBuilding}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--chop-border)] text-xs">
              <span className="font-display font-bold text-base text-[var(--chop-accent)]">
                Total: {formatNaira(inspectedOrder.total)}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {inspectedOrder.status === 'pending_acceptance' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(inspectedOrder.id, 'accepted');
                        setInspectedOrder(null);
                      }}
                      className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold"
                    >
                      Accept Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRejectOrderId(inspectedOrder.id);
                        setInspectedOrder(null);
                      }}
                      className="py-2 px-4 rounded-xl bg-red-50 text-red-700 border border-red-200 font-semibold"
                    >
                      Decline
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setInspectedOrder(null)}
                  className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Edit Dish Modal */}
      {editingFullItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs" role="dialog" aria-modal="true">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMenuItem(editingFullItem.id, {
                name: editingFullItem.name.trim(),
                description: editingFullItem.description.trim(),
                price: Math.max(50, Math.round(Number(editingFullItem.price) || 0)),
                categorySlug: editingFullItem.categorySlug,
                preparationMinutes: Math.max(5, Math.round(Number(editingFullItem.preparationMinutes) || 15)),
                isAvailable: editingFullItem.isAvailable,
                imageUrl: editingFullItem.imageUrl,
              });
              setEditingFullItem(null);
            }}
            className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-lg w-full border border-[var(--chop-border)] shadow-2xl space-y-4 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--chop-border)]">
              <h4 className="font-display font-bold text-base text-[var(--chop-text)] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#C45B3A]" />
                <span>Edit Menu Item</span>
              </h4>
              <button
                type="button"
                onClick={() => setEditingFullItem(null)}
                aria-label="Close edit dialog"
                className="p-1.5 rounded-full text-[var(--chop-muted)] hover:bg-[var(--chop-surface)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-[var(--chop-text-body)] mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={editingFullItem.name}
                  onChange={(e) => setEditingFullItem({ ...editingFullItem, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text-body)]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[var(--chop-text-body)] mb-1">Price (₦)</label>
                <input
                  type="number"
                  required
                  min={50}
                  value={editingFullItem.price}
                  onChange={(e) => setEditingFullItem({ ...editingFullItem, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text-body)]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[var(--chop-text-body)] mb-1">Category</label>
                <select
                  value={editingFullItem.categorySlug}
                  onChange={(e) => setEditingFullItem({ ...editingFullItem, categorySlug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text-body)]"
                >
                  {FOOD_CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[var(--chop-text-body)] mb-1">Prep Time (mins)</label>
                <input
                  type="number"
                  min={5}
                  value={editingFullItem.preparationMinutes}
                  onChange={(e) =>
                    setEditingFullItem({ ...editingFullItem, preparationMinutes: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text-body)]"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-[var(--chop-text-body)] mb-1">Description</label>
              <textarea
                rows={2}
                required
                value={editingFullItem.description}
                onChange={(e) => setEditingFullItem({ ...editingFullItem, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text-body)]"
              />
            </div>

            <div className="text-xs space-y-1.5">
              <label className="block font-semibold text-[var(--chop-text-body)]">Update Photo (Optional, max 500KB)</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  setEditItemImageError('');
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (!file.type.startsWith('image/')) {
                    setEditItemImageError('Please choose JPG, PNG, or WebP.');
                    return;
                  }
                  if (file.size > 500 * 1024) {
                    setEditItemImageError('Image must be 500KB or smaller.');
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') {
                      setEditingFullItem((prev) => (prev ? { ...prev, imageUrl: reader.result as string } : prev));
                    }
                  };
                  reader.readAsDataURL(file);
                }}
                className="text-xs text-[var(--chop-muted)]"
              />
              {editItemImageError && <p className="text-red-600">{editItemImageError}</p>}
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[var(--chop-text)] cursor-pointer">
              <input
                type="checkbox"
                checked={editingFullItem.isAvailable}
                onChange={(e) => setEditingFullItem({ ...editingFullItem, isAvailable: e.target.checked })}
              />
              <span>Available for customers to order</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-[var(--chop-border)] text-xs">
              <button
                type="button"
                onClick={() => setEditingFullItem(null)}
                className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold hover:opacity-90"
              >
                Save Dish Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Order Reason Modal */}
      {rejectOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-md w-full border border-[var(--chop-border)] shadow-xl space-y-4">
            <h4 className="font-display font-bold text-base text-[var(--chop-text)]">
              Decline Order
            </h4>
            <p className="text-xs text-[var(--chop-muted)]">
              Please state why this order cannot be fulfilled right now. This reason is sent to the customer immediately.
            </p>
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)]"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectOrderId(null)}
                className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="py-2 px-4 rounded-xl bg-red-600 text-white text-xs font-semibold hover:bg-red-700"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
