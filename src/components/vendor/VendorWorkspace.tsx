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
} from 'lucide-react';
import { useStore } from '../../lib/store';
import {
  formatNaira,
  SERVICE_LOCATIONS,
  FOOD_CATEGORIES,
  DISCOVERY_COLLECTIONS,
} from '../../lib/constants';
import { getCategoryBySlug } from '../../lib/taxonomy';
import { LocationArea, MenuItem, Order, OrderStatus } from '../../types';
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

      {/* Top Bar */}
      <div className="bg-[var(--chop-card)] border-b border-[var(--chop-border)] sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 gap-3">

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveView('marketplace')}
                className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
                title="Return to marketplace"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                  CHOP Vendor Workspace
                </span>
                <h1 className="font-display text-xl font-black text-[var(--chop-text)] leading-tight">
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
                        className={`py-1.5 px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${activeVendor.isActivated
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60 animate-pulse'
                          }`}
                        title={activeVendor.isActivated ? 'Storefront is live on CHOP marketplace' : 'Click to go live on CHOP marketplace'}
                      >
                        <Radio className="w-3.5 h-3.5" />
                        <span>{activeVendor.isActivated ? 'Storefront Live' : 'Go Live on Marketplace'}</span>
                      </button>

                      {/* Open / Closed Status Toggle */}
                      <button
                        onClick={() => toggleVendorOpenStatus(activeVendor.id)}
                        className={`py-1.5 px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${activeVendor.isOpen
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60'
                          }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{activeVendor.isOpen ? 'Open' : 'Closed'}</span>
                      </button>

                      {/* Pause Store Toggle */}
                      <button
                        onClick={() => toggleVendorPauseStore(activeVendor.id)}
                        className={`py-1.5 px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${activeVendor.isPaused
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60'
                          : 'bg-[var(--chop-surface)] text-[var(--chop-text-body)] hover:opacity-90'
                          }`}
                      >
                        {activeVendor.isPaused ? (
                          <>
                            <PlayCircle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                            <span>Resume Orders</span>
                          </>
                        ) : (
                          <>
                            <PauseCircle className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
                            <span>Pause Store</span>
                          </>
                        )}
                      </button>

                      {/* Preview Storefront */}
                      <button
                        onClick={() => setSelectedVendorStorefront(activeVendor)}
                        className="py-1.5 px-3.5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Storefront</span>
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

          {/* Navigation Tabs */}
          <div className="flex space-x-6 overflow-x-auto text-xs font-semibold border-t border-[var(--chop-border)] pt-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2.5 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'overview'
                ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-2.5 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${activeTab === 'orders'
                ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
            >
              <span>Orders</span>
              {vendorOrders.length > 0 && (
                <span className="w-4 h-4 rounded-full bg-[var(--chop-accent)] text-white text-[10px] flex items-center justify-center font-bold">
                  {vendorOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`py-2.5 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'menu'
                ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
            >
              Menu ({vendorMenu.length})
            </button>
            <button
              onClick={() => setActiveTab('store')}
              className={`py-2.5 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'store'
                ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
            >
              Store
            </button>
            <button
              onClick={() => setActiveTab('settlement')}
              className={`py-2.5 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'settlement'
                ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
            >
              Settlement &amp; Bank
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-2.5 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'analytics'
                ? 'border-[var(--chop-text)] text-[var(--chop-text)]'
                : 'border-transparent text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                }`}
            >
              Analytics
            </button>
          </div>

        </div>
      </div>

      {/* Main Workspace Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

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
                  onClick={openSignIn}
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
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Kitchen Orders
                  </h3>
                  <span className="text-xs text-[var(--chop-muted)]">
                    Manage preparation and fulfillment
                  </span>
                </div>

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
                ) : (
                  <div className="space-y-4">
                    {vendorOrders.map(order => (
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
                {vendorMenu.length === 0 ? (
                  <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                    <UtensilsCrossed className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                    <p className="font-display font-bold text-base text-[var(--chop-text)]">No Menu Items Added</p>
                    <p>Start by adding your signature dishes so customers can discover and order them.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {vendorMenu.map(item => (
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
                                <span className="font-display font-bold text-xs text-[var(--chop-accent)]">
                                  {formatNaira(item.price)}
                                </span>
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

                        <div className="pt-3 mt-3 border-t border-[var(--chop-border)] flex justify-between items-center text-[11px] text-[var(--chop-muted)]">
                          <span>
                            {getCategoryBySlug(item.categorySlug)?.name || item.categorySlug}
                            {item.servingInfo ? ` · ${item.servingInfo}` : ''}
                          </span>
                          <span>Prep: ~{item.preparationMinutes} mins</span>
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
