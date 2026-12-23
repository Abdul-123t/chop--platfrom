import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Trash2,
  LogOut,
  RotateCcw,
  Heart,
  Bookmark,
  Shield,
  Check,
  AlertCircle,
  Lock,
  Mail,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatNaira, SERVICE_LOCATIONS, FOOD_CATEGORIES } from '../../lib/constants';
import { LocationArea, MainCategorySlug } from '../../types';
import { DishImage } from '../common/DishImage';
import { ThemeToggle } from '../common/ThemeToggle';
import { ChopLogo } from '../common/ChopLogo';
import { authService, normalizeUsername, validateUsernameFormat } from '../../lib/supabase';

export const CustomerAccountModal: React.FC = () => {
  const {
    isAccountModalOpen,
    setIsAccountModalOpen,
    accountModalTab,
    setAccountModalTab,
    currentUser,
    logoutCustomer,
    openSignIn,
    openSignUp,
    savedAddresses,
    saveAddress,
    deleteAddress,
    customerOrders,
    setActiveOrderToTrack,
    setIsOrderTrackerOpen,
    favoriteVendorIds,
    toggleFavoriteVendor,
    savedMenuItemIds,
    toggleSavedMenuItem,
    approvedVendors,
    menuItems,
    setSelectedVendorStorefront,
    reorderPastOrder,
    updateCustomerProfile,
    updateCustomerEmail,
    changeCustomerPassword,
    recoverCustomerPassword,
  } = useStore();

  const activeTab = accountModalTab;
  const setActiveTab = setAccountModalTab;
  const [reorderError, setReorderError] = useState<string | null>(null);

  // New Address form
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [label, setLabel] = useState('Hostel / Room');
  const [locationArea, setLocationArea] = useState<LocationArea>('ijagun');
  const [street, setStreet] = useState('');
  const [hostelOrBuilding, setHostelOrBuilding] = useState('');
  const [landmark, setLandmark] = useState('');
  const [directions, setDirections] = useState('');

  // Account Settings & Profile Edit state
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    error?: string;
    suggestions: string[];
  }>({ checking: false, available: null, suggestions: [] });
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Email & Password security updates
  const [newEmailInput, setNewEmailInput] = useState('');
  const [emailStatusMsg, setEmailStatusMsg] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passwordStatusMsg, setPasswordStatusMsg] = useState('');
  const [resetSentMsg, setResetSentMsg] = useState('');

  useEffect(() => {
    if (currentUser) {
      setEditDisplayName(currentUser.displayName || currentUser.fullName || '');
      setEditUsername(currentUser.username || '');
      setNewEmailInput(currentUser.email || '');
      setProfileNotice('');
      setProfileError('');
    }
  }, [currentUser?.id, isAccountModalOpen]);

  // Live username check when editing username inside settings
  useEffect(() => {
    if (!currentUser || activeTab !== 'settings') return;
    const raw = editUsername.trim();
    if (!raw || normalizeUsername(raw) === normalizeUsername(currentUser.username || '')) {
      setUsernameStatus({ checking: false, available: null, suggestions: [] });
      return;
    }

    const fmt = validateUsernameFormat(raw);
    if (!fmt.valid) {
      setUsernameStatus({ checking: false, available: false, error: fmt.error, suggestions: [] });
      return;
    }

    let cancelled = false;
    setUsernameStatus({ checking: true, available: null, suggestions: [] });
    const timer = setTimeout(async () => {
      const res = await authService.checkUsernameAvailability(raw, currentUser.id);
      if (cancelled) return;
      setUsernameStatus({
        checking: false,
        available: res.available,
        error: res.error,
        suggestions: res.suggestions,
      });
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [editUsername, activeTab, currentUser?.id, currentUser?.username]);

  // Always register Escape key listener unconditionally BEFORE any conditional return
  useEffect(() => {
    if (!isAccountModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsAccountModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAccountModalOpen, setIsAccountModalOpen]);

  if (!isAccountModalOpen) return null;

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim() || !landmark.trim()) return;
    saveAddress({
      label: label.trim() || 'Address',
      locationArea,
      street: street.trim(),
      hostelOrBuilding: hostelOrBuilding.trim() || undefined,
      landmark: landmark.trim(),
      directions: directions.trim() || undefined,
      isDefault: savedAddresses.length === 0,
    });
    setIsAddingAddress(false);
    setStreet('');
    setHostelOrBuilding('');
    setLandmark('');
    setDirections('');
  };

  const handleLogout = () => {
    logoutCustomer();
    setIsAccountModalOpen(false);
  };

  const handleSaveIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setProfileError('');
    setProfileNotice('');
    setIsSavingProfile(true);
    try {
      const nextUsername = normalizeUsername(editUsername);
      const changedUsername = nextUsername && nextUsername !== normalizeUsername(currentUser.username || '');
      const res = await updateCustomerProfile({
        displayName: editDisplayName.trim(),
        ...(changedUsername ? { username: nextUsername } : {}),
        onboardingCompleted: true,
      });
      if (res.error) {
        setProfileError(res.error);
      } else {
        setProfileNotice('Profile identity updated.');
      }
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleToggleFoodPreference = async (slug: MainCategorySlug) => {
    if (!currentUser) return;
    const currentPrefs = currentUser.foodPreferences || [];
    const updatedPrefs = currentPrefs.includes(slug)
      ? currentPrefs.filter((p) => p !== slug)
      : [...currentPrefs, slug];
    await updateCustomerProfile({ foodPreferences: updatedPrefs });
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailStatusMsg('');
    const res = await updateCustomerEmail(newEmailInput);
    if (!res.success) {
      setEmailStatusMsg(res.error || 'Could not initiate email update.');
    } else {
      setEmailStatusMsg('If verification is enabled, check your new email inbox to confirm this change.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatusMsg('');
    const res = await changeCustomerPassword(newPasswordInput);
    if (!res.success) {
      setPasswordStatusMsg(res.error || 'Unable to update password.');
    } else {
      setNewPasswordInput('');
      setPasswordStatusMsg('Password updated successfully.');
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none focus:border-[#C45B3A]';

  const displayTitle = currentUser?.displayName || currentUser?.fullName || 'Customer';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/55 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="CHOP Customer Account"
    >
      <div className="bg-[var(--chop-bg)] rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">

        {/* ── Header ── */}
        <div className="p-5 border-b border-[var(--chop-border)] bg-[var(--chop-card)]">
          {!currentUser ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ChopLogo size="sm" decorative />
                <div className="min-w-0">
                  <h3 className="font-display font-extrabold text-lg text-[var(--chop-text)]">My Account</h3>
                  <p className="text-xs text-[var(--chop-muted)] mt-0.5">
                    Sign in with Google or email to view your orders, saved kitchens, and preferences.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAccountModalOpen(false)}
                className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-3 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <ChopLogo size="sm" decorative />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C45B3A] block">
                      CHOP Customer Account
                    </span>
                    <h3 className="font-display font-extrabold text-lg text-[var(--chop-text)] truncate">
                      Welcome back, {displayTitle}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => setIsAccountModalOpen(false)}
                  className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]">
                <div className="w-10 h-10 rounded-full bg-[var(--chop-btn-primary-bg)] flex items-center justify-center shrink-0">
                  <span className="text-[var(--chop-btn-primary-text)] text-sm font-black uppercase">
                    {displayTitle[0] || 'C'}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[var(--chop-text)] truncate">{displayTitle}</p>
                    {currentUser.username && (
                      <span className="text-[11px] font-semibold text-[#C45B3A] truncate">
                        @{currentUser.username}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--chop-muted)] truncate">
                    Private email · {SERVICE_LOCATIONS[currentUser.preferredLocation]?.name || 'Ijebu Ode'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="shrink-0 flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg text-[var(--chop-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 border border-[var(--chop-border)] text-[11px] font-semibold transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}

          {/* Theme Preference Control */}
          <div className="mt-3.5 pt-3 border-t border-[var(--chop-border)]/70 flex items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
              Appearance
            </span>
            <ThemeToggle variant="segmented" className="w-56" />
          </div>
        </div>

        {/* Not authenticated: clean welcome prompt */}
        {!currentUser ? (
          <div className="flex flex-col items-center justify-center py-12 px-6 text-center space-y-4">
            <ChopLogo size="lg" decorative />
            <div>
              <p className="font-display font-bold text-[var(--chop-text)]">Sign in to your CHOP account</p>
              <p className="text-xs text-[var(--chop-muted)] mt-1 max-w-xs">
                Save favourite kitchens, pick food preferences, and reorder past meals faster.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsAccountModalOpen(false);
                  openSignIn();
                }}
                className="py-2.5 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAccountModalOpen(false);
                  openSignUp();
                }}
                className="py-2.5 px-5 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs font-semibold hover:bg-[var(--chop-surface)]"
              >
                Create Account
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Dashboard Tabs */}
            <div className="grid grid-cols-4 p-2 bg-[var(--chop-card)] border-b border-[var(--chop-border)] gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`py-2 text-xs font-semibold rounded-xl transition-all ${activeTab === 'orders'
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                  : 'text-[var(--chop-muted)] hover:bg-[var(--chop-bg)]'
                  }`}
              >
                Orders ({customerOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('saved')}
                className={`py-2 text-xs font-semibold rounded-xl transition-all ${activeTab === 'saved'
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                  : 'text-[var(--chop-muted)] hover:bg-[var(--chop-bg)]'
                  }`}
              >
                Saved ({favoriteVendorIds.length + savedMenuItemIds.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('addresses')}
                className={`py-2 text-xs font-semibold rounded-xl transition-all ${activeTab === 'addresses'
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                  : 'text-[var(--chop-muted)] hover:bg-[var(--chop-bg)]'
                  }`}
              >
                Addresses ({savedAddresses.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`py-2 text-xs font-semibold rounded-xl transition-all ${activeTab === 'settings'
                  ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                  : 'text-[var(--chop-muted)] hover:bg-[var(--chop-bg)]'
                  }`}
              >
                Settings
              </button>
            </div>

            {/* Content */}
            <div className="p-5 overflow-y-auto flex-1 space-y-4">

              {/* ── ORDERS TAB ── */}
              {activeTab === 'orders' && (
                <div className="space-y-3">
                  {reorderError && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs">
                      {reorderError}
                    </div>
                  )}
                  {customerOrders.length === 0 ? (
                    <div className="text-center py-10 bg-[var(--chop-card)] rounded-2xl border border-[var(--chop-border)] p-6 text-xs text-[var(--chop-muted)] space-y-1.5">
                      <p className="font-display font-bold text-sm text-[var(--chop-text)]">No orders yet</p>
                      <p>
                        Once you place an order on CHOP, live order tracking and one-tap repeat ordering will appear here.
                      </p>
                    </div>
                  ) : (
                    customerOrders.map((ord) => (
                      <div key={ord.id} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-display font-bold text-sm text-[var(--chop-text)]">{ord.vendorName}</span>
                            <p className="text-[11px] text-[var(--chop-muted)]">
                              Order #{ord.orderNumber} &bull; {new Date(ord.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider py-1 px-2 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)] capitalize">
                            {ord.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="flex flex-wrap justify-between items-center gap-2 pt-2 border-t border-[var(--chop-border)]">
                          <span className="font-bold text-[var(--chop-accent)]">{formatNaira(ord.total)}</span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setReorderError(null);
                                const res = reorderPastOrder(ord);
                                if (res.success) {
                                  setIsAccountModalOpen(false);
                                } else {
                                  setReorderError(res.message || 'Unable to reorder right now.');
                                }
                              }}
                              className="py-1 px-3 rounded-lg bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text)] text-[11px] font-semibold hover:bg-[var(--chop-surface)] inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Order Again</span>
                            </button>
                            <button
                              onClick={() => {
                                setActiveOrderToTrack(ord);
                                setIsAccountModalOpen(false);
                                setIsOrderTrackerOpen(true);
                              }}
                              className="py-1 px-3 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-[11px] font-semibold hover:opacity-90"
                            >
                              Track Status
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── SAVED KITCHENS, DISHES & FOOD PREFERENCES TAB ── */}
              {activeTab === 'saved' && (
                <div className="space-y-5">
                  {/* Food Preferences */}
                  <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                        Food Preferences
                      </h4>
                      <span className="text-[11px] text-[var(--chop-muted)]">
                        {(currentUser.foodPreferences || []).length} selected
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {FOOD_CATEGORIES.filter((c) => c.isActive).map((cat) => {
                        const selected = (currentUser.foodPreferences || []).includes(cat.slug);
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => handleToggleFoodPreference(cat.slug)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${selected
                              ? 'bg-[#C45B3A] text-white border-[#C45B3A]'
                              : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/40'
                              }`}
                          >
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Favourite Kitchens */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--chop-muted)] flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
                      <span>Favourite Kitchens</span>
                    </h4>
                    {(() => {
                      const favVendors = approvedVendors.filter(v => favoriteVendorIds.includes(v.id));
                      if (favVendors.length === 0) {
                        return (
                          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-muted)]">
                            No saved kitchens yet. Save kitchens directly from their storefronts.
                          </div>
                        );
                      }
                      return favVendors.map(v => (
                        <div key={v.id} className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <p className="font-display font-bold text-[var(--chop-text)] truncate">{v.businessName}</p>
                            <p className="text-[11px] text-[var(--chop-muted)] truncate">{SERVICE_LOCATIONS[v.locationArea].name}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedVendorStorefront(v);
                                setIsAccountModalOpen(false);
                              }}
                              className="py-1 px-2.5 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-[11px] font-semibold hover:opacity-90"
                            >
                              Open
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleFavoriteVendor(v.id)}
                              className="p-1 text-[var(--chop-muted)] hover:text-red-500"
                              aria-label="Remove saved kitchen"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>

                  {/* Saved Dishes */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--chop-muted)] flex items-center gap-1.5">
                      <Bookmark className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
                      <span>Favourite Meals</span>
                    </h4>
                    {(() => {
                      const savedDishes = menuItems.filter(m => savedMenuItemIds.includes(m.id));
                      if (savedDishes.length === 0) {
                        return (
                          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-muted)]">
                            No saved meals yet. Bookmark dishes while exploring vendor menus.
                          </div>
                        );
                      }
                      return savedDishes.map(item => {
                        const dishVendor = approvedVendors.find(v => v.id === item.vendorId);
                        return (
                          <div key={item.id} className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                                <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} variant="thumb" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-display font-bold text-[var(--chop-text)] truncate">{item.name}</p>
                                <p className="text-[11px] text-[var(--chop-accent)] font-semibold">{formatNaira(item.price)}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {dishVendor && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedVendorStorefront(dishVendor);
                                    setIsAccountModalOpen(false);
                                  }}
                                  className="py-1 px-2.5 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-[11px] font-semibold hover:opacity-90"
                                >
                                  View
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => toggleSavedMenuItem(item.id)}
                                className="p-1 text-[var(--chop-muted)] hover:text-red-500"
                                aria-label="Remove saved dish"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {/* ── ADDRESSES TAB ── */}
              {activeTab === 'addresses' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[var(--chop-muted)]">
                      Save your hostels, halls and landmarks for faster checkout.
                    </p>
                    {!isAddingAddress && (
                      <button
                        onClick={() => setIsAddingAddress(true)}
                        className="py-1.5 px-3 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold flex items-center gap-1 hover:opacity-90"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    )}
                  </div>

                  {isAddingAddress && (
                    <form onSubmit={handleSaveAddress} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
                      <h4 className="font-display text-xs font-bold text-[var(--chop-text)]">New Delivery Address</h4>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">Label</label>
                          <input type="text" required value={label} onChange={(e) => setLabel(e.target.value)} className={inputClass} />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">Service Area</label>
                          <select value={locationArea} onChange={(e) => setLocationArea(e.target.value as LocationArea)} className={inputClass}>
                            <option value="ijebu-ode">Ijebu Ode</option>
                            <option value="ijagun">Ijagun</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">Street / Building <span className="text-[var(--chop-accent)]">*</span></label>
                        <input type="text" required value={street} onChange={(e) => setStreet(e.target.value)} placeholder="e.g. 8 New Road or Folagbade" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">Hostel / Estate (optional)</label>
                        <input type="text" value={hostelOrBuilding} onChange={(e) => setHostelOrBuilding(e.target.value)} placeholder="e.g. Excellence Hostel, Block B" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">Landmark <span className="text-[var(--chop-accent)]">*</span></label>
                        <input type="text" required value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Opposite Bovas Filling Station" className={inputClass} />
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button type="submit" className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90">Save Address</button>
                        <button type="button" onClick={() => setIsAddingAddress(false)} className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold hover:opacity-90">Cancel</button>
                      </div>
                    </form>
                  )}

                  {savedAddresses.length === 0 && !isAddingAddress ? (
                    <div className="text-center py-8 bg-[var(--chop-card)] rounded-2xl border border-[var(--chop-border)] p-6 text-xs text-[var(--chop-muted)]">
                      No saved addresses yet. Add one when you are ready for delivery.
                    </div>
                  ) : (
                    savedAddresses.map((addr) => (
                      <div key={addr.id} className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-start justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display font-bold text-sm text-[var(--chop-text)]">{addr.label}</span>
                            <span className="text-[10px] text-[var(--chop-accent)] bg-[var(--chop-accent)]/10 px-1.5 py-0.5 rounded font-semibold">
                              {SERVICE_LOCATIONS[addr.locationArea].name}
                            </span>
                          </div>
                          <p className="text-[var(--chop-text-body)] font-medium">{addr.street}</p>
                          {addr.hostelOrBuilding && <p className="text-[var(--chop-muted)]">{addr.hostelOrBuilding}</p>}
                          <p className="text-[11px] text-[var(--chop-muted)]">Landmark: {addr.landmark}</p>
                        </div>
                        <button onClick={() => deleteAddress(addr.id)} className="text-[var(--chop-muted)] hover:text-red-500 p-1" aria-label="Delete address">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── SETTINGS & SECURITY TAB ── */}
              {activeTab === 'settings' && (
                <div className="space-y-4">
                  {/* Profile Identity Editor */}
                  <form onSubmit={handleSaveIdentity} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3 text-xs">
                    <h4 className="font-display font-bold text-sm text-[var(--chop-text)]">
                      CHOP Identity
                    </h4>
                    {profileError && (
                      <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{profileError}</span>
                      </p>
                    )}
                    {profileNotice && (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{profileNotice}</span>
                      </p>
                    )}
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">
                        Preferred Display Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editDisplayName}
                        onChange={(e) => setEditDisplayName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1">
                        Unique CHOP Username
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-[#C45B3A]">@</span>
                        <input
                          type="text"
                          value={editUsername}
                          onChange={(e) =>
                            setEditUsername(e.target.value.replace(/^@+/, '').toLowerCase())
                          }
                          className={`${inputClass} pl-7`}
                        />
                      </div>
                      {usernameStatus.checking && (
                        <p className="text-[11px] text-[var(--chop-muted)] mt-1">Checking availability…</p>
                      )}
                      {!usernameStatus.checking && usernameStatus.available === true && (
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">
                          ✓ @{normalizeUsername(editUsername)} is available
                        </p>
                      )}
                      {!usernameStatus.checking && usernameStatus.available === false && (
                        <div className="mt-1 space-y-1">
                          <p className="text-[11px] text-red-600 dark:text-red-400">{usernameStatus.error}</p>
                          {usernameStatus.suggestions.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {usernameStatus.suggestions.map((alt) => (
                                <button
                                  key={alt}
                                  type="button"
                                  onClick={() => setEditUsername(alt)}
                                  className="px-2 py-0.5 rounded-full bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[11px] font-semibold text-[var(--chop-text)]"
                                >
                                  @{alt}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isSavingProfile || usernameStatus.checking || usernameStatus.available === false}
                      className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50"
                    >
                      {isSavingProfile ? 'Saving…' : 'Save Identity'}
                    </button>
                  </form>

                  {/* Private Email Update */}
                  <form onSubmit={handleUpdateEmail} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5 text-xs">
                    <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
                      <Mail className="w-4 h-4 text-[#C45B3A]" />
                      <span>Private Email Address</span>
                    </div>
                    <p className="text-[11px] text-[var(--chop-muted)]">
                      Used for authentication and verified order receipts. Never displayed publicly.
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={newEmailInput}
                        onChange={(e) => setNewEmailInput(e.target.value)}
                        className={inputClass}
                      />
                      <button
                        type="submit"
                        className="py-2 px-3.5 rounded-lg bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold shrink-0 hover:opacity-90"
                      >
                        Update
                      </button>
                    </div>
                    {emailStatusMsg && (
                      <p className="text-[11px] text-[var(--chop-accent)] font-medium">{emailStatusMsg}</p>
                    )}
                  </form>

                  {/* Password & Connected Methods */}
                  <form onSubmit={handleChangePassword} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3 text-xs">
                    <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
                      <Lock className="w-4 h-4 text-[#C45B3A]" />
                      <span>Account Security</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="text-[var(--chop-muted)] font-semibold">Connected sign-in methods:</span>
                      {(currentUser.authProviders || ['email']).map((prov) => (
                        <span
                          key={prov}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold capitalize"
                        >
                          <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          {prov === 'google' ? 'Google' : 'Email & Password'}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="block text-[11px] font-semibold text-[var(--chop-text-body)]">
                        Change Password
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="password"
                          value={newPasswordInput}
                          onChange={(e) => setNewPasswordInput(e.target.value)}
                          placeholder="New password (8+ chars, letter & number)"
                          className={inputClass}
                        />
                        <button
                          type="submit"
                          className="py-2 px-3.5 rounded-lg bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold shrink-0 hover:opacity-90"
                        >
                          Save
                        </button>
                      </div>
                      {passwordStatusMsg && (
                        <p className="text-[11px] text-[var(--chop-accent)] font-medium">{passwordStatusMsg}</p>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[var(--chop-border)] flex items-center justify-between">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!currentUser.email) return;
                          const res = await recoverCustomerPassword(currentUser.email);
                          setResetSentMsg(
                            res.success
                              ? 'Password reset email requested.'
                              : res.error || 'Could not request reset email.'
                          );
                        }}
                        className="text-[11px] font-semibold text-[#C45B3A] hover:underline"
                      >
                        Send password reset email
                      </button>
                      {resetSentMsg && (
                        <span className="text-[11px] text-[var(--chop-muted)]">{resetSentMsg}</span>
                      )}
                    </div>
                  </form>
                </div>
              )}

            </div>
          </>
        )}

      </div>
    </div>
  );
};
