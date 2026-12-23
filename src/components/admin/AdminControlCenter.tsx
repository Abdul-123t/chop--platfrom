import React, { useState } from 'react';
import {
  ShieldAlert,
  Store,
  Users,
  ShoppingBag,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  Lock,
  ArrowLeft,
  Settings,
  Sparkles,
  Search,
  Radio,
  RotateCcw,
  MessageSquare,
  DollarSign,
  LayoutGrid,
  Tags,
  ClipboardList,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatNaira, SERVICE_LOCATIONS, FOOD_CATEGORIES } from '../../lib/constants';
import { ApplicationStatus, VendorApplication, Complaint, RefundRecord, LocationArea } from '../../types';
import { ChopLogo } from '../common/ChopLogo';

type AdminTab =
  | 'overview'
  | 'applications'
  | 'vendors'
  | 'customers'
  | 'categories'
  | 'waitlist'
  | 'orders'
  | 'service-areas'
  | 'complaints'
  | 'refunds'
  | 'logs';

export const AdminControlCenter: React.FC = () => {
  const {
    vendorApplications,
    updateApplicationStatus,
    approvedVendors,
    menuItems,
    waitlistEntries,
    orders,
    auditLogs,
    setActiveView,
    toggleVendorPauseStore,
    toggleVendorStorefrontActivation,
    suspendVendor,
    setSelectedVendorStorefront,
    complaints,
    resolveComplaint,
    refundRecords,
    processRefund,
    serviceAreaFees,
    updateServiceAreaDeliveryFee,
    currentUser,
    loginCustomer,
  } = useStore();

  // Role-based / Credential-based Admin Auth Gate
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return currentUser?.role === 'admin';
  });
  const [adminEmail, setAdminEmail] = useState('admin@chopijebu.com');
  const [adminPasskey, setAdminPasskey] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Application feedback modal
  const [actionModalApp, setActionModalApp] = useState<{ app: VendorApplication; action: ApplicationStatus } | null>(null);
  const [adminFeedback, setAdminFeedback] = useState('');

  // Complaint resolution modal
  const [resolvingComplaint, setResolvingComplaint] = useState<Complaint | null>(null);
  const [resolutionStatus, setResolutionStatus] = useState<Complaint['status']>('resolved');
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Refund creation modal
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);
  const [refundOrderId, setRefundOrderId] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('Quality issue reported by customer');

  // Service fee state
  const [editingFees, setEditingFees] = useState<{ 'ijebu-ode': number; ijagun: number }>({
    'ijebu-ode': serviceAreaFees['ijebu-ode'] || 600,
    ijagun: serviceAreaFees.ijagun || 450,
  });
  const [feeSaveNotice, setFeeSaveNotice] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const expectedPin = (import.meta as any).env?.VITE_ADMIN_PIN || '2026';
    if (adminEmail.trim().includes('@') && adminPasskey === expectedPin) {
      await loginCustomer(adminEmail.trim(), adminPasskey, 'admin');
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Authentication failed. Verify your admin email and valid CHOP passkey.');
    }
  };

  const handleConfirmApplicationAction = () => {
    if (actionModalApp) {
      updateApplicationStatus(actionModalApp.app.id, actionModalApp.action, adminFeedback.trim() || undefined);
      setActionModalApp(null);
      setAdminFeedback('');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[var(--chop-bg)] flex items-center justify-center p-4">
        <div className="bg-[var(--chop-card)] rounded-3xl p-8 max-w-sm w-full border border-[var(--chop-border)] shadow-xl text-center space-y-4">
          <div className="flex justify-center">
            <ChopLogo size="lg" decorative />
          </div>
          <h2 className="font-display text-2xl font-black text-[var(--chop-text)]">
            Admin Control Centre
          </h2>
          <p className="text-xs text-[var(--chop-muted)]">
            Restricted access for the CHOP founding team &amp; authorized administrators.
          </p>

          <form onSubmit={handleAdminLogin} className="space-y-3">
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
            />
            <input
              type="password"
              required
              value={adminPasskey}
              onChange={(e) => setAdminPasskey(e.target.value)}
              placeholder="Admin Password / Secret"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] font-mono text-xs text-[var(--chop-text-body)] focus:outline-none"
            />
            {authError && <p className="text-xs text-red-600 dark:text-red-400">{authError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
            >
              Authenticate Admin Session
            </button>
          </form>

          <button
            onClick={() => setActiveView('marketplace')}
            className="text-xs text-[var(--chop-muted)] hover:underline pt-2 block"
          >
            &larr; Return to Marketplace
          </button>
        </div>
      </div>
    );
  }

  const pendingApps = vendorApplications.filter(a => a.status === 'pending');
  const openComplaintsCount = complaints.filter(c => c.status === 'open').length;

  // Derive genuine customer activity solely from real placed orders & signed-in non-admin sessions
  const derivedCustomers = React.useMemo(() => {
    const byKey = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        phone: string;
        locationArea: LocationArea;
        ordersCount: number;
        totalSpent: number;
        lastOrderAt?: string;
      }
    >();

    if (currentUser && currentUser.role !== 'admin') {
      const key = currentUser.email.toLowerCase() || currentUser.phone;
      byKey.set(key, {
        id: currentUser.id,
        name: currentUser.fullName,
        email: currentUser.email,
        phone: currentUser.phone,
        locationArea: currentUser.preferredLocation,
        ordersCount: 0,
        totalSpent: 0,
      });
    }

    for (const ord of orders) {
      const key = (ord.customerEmail || ord.customerPhone || ord.customerId).toLowerCase();
      const existing = byKey.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += ord.total;
        if (!existing.lastOrderAt || ord.createdAt > existing.lastOrderAt) {
          existing.lastOrderAt = ord.createdAt;
        }
      } else {
        byKey.set(key, {
          id: ord.customerId,
          name: ord.customerName,
          email: ord.customerEmail,
          phone: ord.customerPhone,
          locationArea: ord.locationArea,
          ordersCount: 1,
          totalSpent: ord.total,
          lastOrderAt: ord.createdAt,
        });
      }
    }

    return Array.from(byKey.values());
  }, [orders, currentUser]);

  const adminNavItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
      { id: 'overview', label: 'Overview', icon: <LayoutGrid className="w-4 h-4" /> },
      {
        id: 'applications',
        label: 'Applications',
        icon: <ClipboardList className="w-4 h-4" />,
        badge: pendingApps.length,
      },
      {
        id: 'vendors',
        label: `Vendors (${approvedVendors.length})`,
        icon: <Store className="w-4 h-4" />,
      },
      {
        id: 'customers',
        label: `Customers (${derivedCustomers.length})`,
        icon: <Users className="w-4 h-4" />,
      },
      {
        id: 'categories',
        label: `Categories (${FOOD_CATEGORIES.length})`,
        icon: <Tags className="w-4 h-4" />,
      },
      {
        id: 'orders',
        label: `Orders (${orders.length})`,
        icon: <ShoppingBag className="w-4 h-4" />,
      },
      {
        id: 'complaints',
        label: 'Complaints',
        icon: <MessageSquare className="w-4 h-4" />,
        badge: openComplaintsCount,
      },
      {
        id: 'refunds',
        label: `Refunds (${refundRecords.length})`,
        icon: <DollarSign className="w-4 h-4" />,
      },
      {
        id: 'service-areas',
        label: 'Service Areas',
        icon: <MapPin className="w-4 h-4" />,
      },
      {
        id: 'waitlist',
        label: `Waitlist (${waitlistEntries.length})`,
        icon: <Sparkles className="w-4 h-4" />,
      },
      {
        id: 'logs',
        label: `Audit Trail (${auditLogs.length})`,
        icon: <FileText className="w-4 h-4" />,
      },
    ];

  return (
    <div className="bg-[var(--chop-bg)] min-h-screen pb-16">

      {/* Mobile Compact Header + Nav (< lg) */}
      <div className="lg:hidden bg-[#141414] dark:bg-[var(--chop-card)] text-white dark:text-[var(--chop-text)] sticky top-20 z-30 border-b border-black dark:border-[var(--chop-border)]">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setActiveView('marketplace')}
              className="p-1.5 rounded-full text-white/75 dark:text-[var(--chop-muted)] hover:bg-white/10"
              title="Return to marketplace"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <ChopLogo size="xs" decorative className="border-white/15" />
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C45B3A] block">
                Founder Console
              </span>
              <h1 className="font-display text-sm font-black truncate">
                CHOP Admin Control
              </h1>
            </div>
          </div>

          <button
            onClick={() => setIsAuthenticated(false)}
            className="py-1.5 px-3 rounded-xl border border-white/20 dark:border-[var(--chop-border)] text-xs font-semibold shrink-0"
          >
            Lock
          </button>
        </div>

        <div className="px-4 pb-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {adminNavItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors ${isActive
                  ? 'bg-[#C45B3A] text-white'
                  : 'bg-white/10 dark:bg-[var(--chop-surface)] text-white/80 dark:text-[var(--chop-text-body)]'
                  }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-white text-[#141414] text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Sidebar + Main Admin Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 lg:flex lg:items-start lg:gap-8">

        {/* Dedicated Desktop Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 sticky top-24 bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-4 space-y-4">
          <div className="pb-3 border-b border-[var(--chop-border)] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[var(--chop-accent)]">
                <ChopLogo size="xs" decorative />
                <span>Founder Console</span>
              </span>
              <button
                onClick={() => setIsAuthenticated(false)}
                className="p-1.5 rounded-lg text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
                title="Lock admin session"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            </div>
            <h1 className="font-display text-lg font-black text-[var(--chop-text)] leading-tight">
              CHOP Admin Centre
            </h1>
            <p className="text-[11px] text-[var(--chop-muted)]">
              Hubs: Ijebu Ode &bull; Ijagun
            </p>
          </div>

          <nav className="space-y-1" aria-label="Admin sections">
            {adminNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${isActive
                    ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                    : 'text-[var(--chop-text-body)] hover:bg-[var(--chop-surface)]'
                    }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--chop-accent)] text-white text-[10px] font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => setActiveView('marketplace')}
            className="w-full py-2 px-3 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Marketplace</span>
          </button>
        </aside>

        {/* Admin Content Area */}
        <div className="flex-1 min-w-0">

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">

              {/* Real Zero-State Operational Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                    Pending Applications
                  </span>
                  <p className="font-display text-3xl font-black text-[var(--chop-text)]">
                    {pendingApps.length}
                  </p>
                  <span className="text-[11px] text-[var(--chop-muted)] block">
                    {pendingApps.length === 0 ? 'All applications vetted' : 'Awaiting physical check'}
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                    Live Approved Vendors
                  </span>
                  <p className="font-display text-3xl font-black text-[var(--chop-text)]">
                    {approvedVendors.length}
                  </p>
                  <span className="text-[11px] text-[var(--chop-muted)] block">
                    {approvedVendors.length === 0 ? 'Strictly zero fake vendors' : 'Verified digital storefronts'}
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                    Launch Waitlist Total
                  </span>
                  <p className="font-display text-3xl font-black text-[var(--chop-accent)]">
                    {waitlistEntries.length}
                  </p>
                  <span className="text-[11px] text-[var(--chop-muted)] block">
                    Students &amp; Residents registered
                  </span>
                </div>

                <div className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                    Platform GMV (₦)
                  </span>
                  <p className="font-display text-3xl font-black text-[var(--chop-text)]">
                    {formatNaira(orders.reduce((acc, o) => acc + o.total, 0))}
                  </p>
                  <span className="text-[11px] text-[var(--chop-muted)] block">
                    {orders.length} orders recorded
                  </span>
                </div>

              </div>

              {/* Quick Action Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Applications Queue */}
                <div className="p-6 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-display font-bold text-base text-[var(--chop-text)]">
                      Applications Queue
                    </h3>
                    <button
                      onClick={() => setActiveTab('applications')}
                      className="text-xs font-semibold text-[var(--chop-accent)] hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  {vendorApplications.length === 0 ? (
                    <div className="text-center py-10 text-xs text-[var(--chop-muted)]">
                      No vendor applications submitted yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {vendorApplications.slice(0, 3).map(app => (
                        <div key={app.id} className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-[var(--chop-text)]">{app.businessName}</p>
                            <p className="text-[var(--chop-muted)]">{app.businessCategory} &bull; {SERVICE_LOCATIONS[app.locationArea].name}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${app.status === 'approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                            app.status === 'pending' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                            }`}>
                            {app.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Service Areas Summary */}
                <div className="p-6 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4">
                  <h3 className="font-display font-bold text-base text-[var(--chop-text)]">
                    Configured Service Hubs
                  </h3>

                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-[var(--chop-text)]">Ijebu Ode</p>
                        <p className="text-[var(--chop-muted)]">Base Delivery: ₦600 &bull; General Service Location</p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>

                    <div className="p-4 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-[var(--chop-text)]">Ijagun</p>
                        <p className="text-[var(--chop-muted)]">Base Delivery: ₦450 &bull; TASUED &amp; Surrounds</p>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[var(--chop-muted)]">
                    Strict rule: No third city or state can be activated until local Ijebu operations reach target reliability.
                  </p>
                </div>

              </div>

            </div>
          )}

          {/* APPLICATIONS TAB */}
          {activeTab === 'applications' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Vendor Applications ({vendorApplications.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Review kitchen submissions. Approving automatically creates a live vendor profile.
                  </p>
                </div>
              </div>

              {vendorApplications.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                  <Store className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                  <p className="font-bold text-[var(--chop-text)]">No Applications Yet</p>
                  <p>New founding vendor applications will appear here with full verification details.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {vendorApplications.map(app => (
                    <div
                      key={app.id}
                      className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--chop-border)]">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-display font-extrabold text-base text-[var(--chop-text)]">
                              {app.businessName}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${app.status === 'approved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' :
                              app.status === 'pending' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' :
                                app.status === 'rejected' ? 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300' : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                              }`}>
                              {app.status}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--chop-muted)] mt-0.5">
                            Owner: <strong>{app.ownerName}</strong> &bull; Contact: <strong>{app.phone}</strong> &bull; Location: <strong>{SERVICE_LOCATIONS[app.locationArea].name}</strong>
                          </p>
                        </div>

                        <span className="text-[11px] text-[var(--chop-muted)]">
                          ID: {app.id}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[var(--chop-text-body)]">
                        <div className="bg-[var(--chop-bg)] p-3 rounded-2xl space-y-1">
                          <span className="font-bold text-[var(--chop-muted)] block">Address &amp; Landmark:</span>
                          <p>{app.specificAddress}</p>
                          <p className="text-[var(--chop-muted)]">Landmark: {app.landmark}</p>
                        </div>

                        <div className="bg-[var(--chop-bg)] p-3 rounded-2xl space-y-1">
                          <span className="font-bold text-[var(--chop-muted)] block">Business Details:</span>
                          <p>Type: {app.businessCategory} &bull; Hours: {app.openingHours}</p>
                          <p className="text-[var(--chop-muted)]">Specialties: {app.foodCategories.join(', ')}</p>
                        </div>
                      </div>

                      {app.description && (
                        <p className="text-xs text-[var(--chop-muted)] italic">
                          &ldquo;{app.description}&rdquo;
                        </p>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--chop-border)]">
                        {app.status !== 'approved' && (
                          <button
                            onClick={() => setActionModalApp({ app, action: 'approved' })}
                            className="py-1.5 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                          >
                            Approve Vendor
                          </button>
                        )}
                        {app.status !== 'needs_info' && (
                          <button
                            onClick={() => setActionModalApp({ app, action: 'needs_info' })}
                            className="py-1.5 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90"
                          >
                            Request More Info
                          </button>
                        )}
                        {app.status !== 'rejected' && (
                          <button
                            onClick={() => setActionModalApp({ app, action: 'rejected' })}
                            className="py-1.5 px-4 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60 text-xs font-semibold hover:opacity-90"
                          >
                            Reject Application
                          </button>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* CUSTOMERS TAB */}
          {activeTab === 'customers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Customer Accounts &amp; Order Buyers ({derivedCustomers.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Real customer accounts and verified buyers who have placed orders on CHOP (strictly zero fake profiles).
                  </p>
                </div>
              </div>

              {derivedCustomers.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                  <Users className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                  <p className="font-bold text-[var(--chop-text)]">No Customer Activity Yet</p>
                  <p>Waitlist signups remain preserved separately under Waitlist Subscribers.</p>
                </div>
              ) : (
                <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[var(--chop-surface)] text-[var(--chop-muted)] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="p-3.5">Customer</th>
                          <th className="p-3.5">Contact</th>
                          <th className="p-3.5">Hub</th>
                          <th className="p-3.5">Orders</th>
                          <th className="p-3.5">Total Spend</th>
                          <th className="p-3.5">Last Active</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--chop-border)]">
                        {derivedCustomers.map((cust) => (
                          <tr key={cust.id + cust.email} className="hover:bg-[var(--chop-bg)]">
                            <td className="p-3.5 font-semibold text-[var(--chop-text)]">{cust.name}</td>
                            <td className="p-3.5 text-[var(--chop-muted)]">
                              {cust.email}
                              {cust.phone && <><br />{cust.phone}</>}
                            </td>
                            <td className="p-3.5 text-[var(--chop-text-body)]">
                              {SERVICE_LOCATIONS[cust.locationArea].name}
                            </td>
                            <td className="p-3.5 font-semibold text-[var(--chop-text)]">{cust.ordersCount}</td>
                            <td className="p-3.5 font-bold text-[var(--chop-accent)]">{formatNaira(cust.totalSpent)}</td>
                            <td className="p-3.5 text-[var(--chop-muted)]">
                              {cust.lastOrderAt ? new Date(cust.lastOrderAt).toLocaleDateString() : 'Signed in'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CATEGORIES MANAGEMENT TAB */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Marketplace Food Categories ({FOOD_CATEGORIES.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Official food taxonomy active across Ijebu Ode and Ijagun storefronts.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FOOD_CATEGORIES.map((cat) => {
                  const liveDishCount = menuItems.filter(
                    (m) => m.isAvailable && m.categorySlug === cat.slug
                  ).length;
                  return (
                    <div
                      key={cat.id}
                      className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-[var(--chop-muted)]">
                            {String(cat.displayOrder).padStart(2, '0')}
                          </span>
                          <h4 className="font-display font-bold text-sm text-[var(--chop-text)]">
                            {cat.name}
                          </h4>
                        </div>
                        <p className="text-[var(--chop-muted)] line-clamp-2">{cat.tagline}</p>
                        <p className="text-[11px] font-semibold text-[var(--chop-accent)]">
                          {liveDishCount} live menu item{liveDishCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0">
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* APPROVED VENDORS TAB */}
          {activeTab === 'vendors' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Approved Live Vendors ({approvedVendors.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    These are the only kitchens visible in the public customer marketplace.
                  </p>
                </div>
              </div>

              {approvedVendors.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                  <Store className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                  <p className="font-bold text-[var(--chop-text)]">Zero Live Vendors</p>
                  <p>Approve an incoming application above to publish the first live kitchen storefront.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {approvedVendors.map(vendor => (
                    <div key={vendor.id} className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-display font-bold text-base text-[var(--chop-text)]">{vendor.businessName}</h4>
                          <p className="text-xs text-[var(--chop-muted)]">{SERVICE_LOCATIONS[vendor.locationArea].name} &bull; {vendor.address}</p>
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${vendor.isPaused ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          }`}>
                          {vendor.isPaused ? 'Paused' : 'Active'}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--chop-border)]">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full self-center ${vendor.isActivated ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300' : 'bg-[var(--chop-surface)] text-[var(--chop-muted)]'
                          }`}>
                          {vendor.isActivated ? 'Storefront Live' : 'Setup Required'}
                        </span>
                        <button
                          onClick={() => setSelectedVendorStorefront(vendor)}
                          className="py-1.5 px-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                        >
                          Preview
                        </button>
                        <button
                          onClick={() => toggleVendorPauseStore(vendor.id)}
                          className="py-1.5 px-3 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90"
                        >
                          {vendor.isPaused ? 'Resume' : 'Pause'}
                        </button>
                        <button
                          onClick={() => toggleVendorStorefrontActivation(vendor.id)}
                          className={`py-1.5 px-3 rounded-xl text-xs font-semibold ${vendor.isActivated
                            ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 hover:opacity-90'
                            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 hover:opacity-90'
                            }`}
                        >
                          {vendor.isActivated ? 'Deactivate' : 'Activate Storefront'}
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt(`Reason for suspending ${vendor.businessName}:`);
                            if (reason) suspendVendor(vendor.id, reason);
                          }}
                          className="py-1.5 px-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60 text-xs font-semibold hover:opacity-90"
                        >
                          Suspend
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* WAITLIST TAB */}
          {activeTab === 'waitlist' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Launch Waitlist ({waitlistEntries.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Genuine potential customers and food lovers waiting for the marketplace launch.
                  </p>
                </div>
              </div>

              {waitlistEntries.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)]">
                  No waitlist registrations recorded yet.
                </div>
              ) : (
                <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[var(--chop-surface)] text-[var(--chop-muted)] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="p-3.5">Name</th>
                          <th className="p-3.5">Contact</th>
                          <th className="p-3.5">Hub</th>
                          <th className="p-3.5">Interest</th>
                          <th className="p-3.5">Wishlist</th>
                          <th className="p-3.5">Joined</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--chop-border)]">
                        {waitlistEntries.map(entry => (
                          <tr key={entry.id} className="hover:bg-[var(--chop-bg)]">
                            <td className="p-3.5 font-semibold text-[var(--chop-text)]">{entry.fullName}</td>
                            <td className="p-3.5 text-[var(--chop-muted)]">{entry.email}<br />{entry.phone}</td>
                            <td className="p-3.5 font-medium text-[var(--chop-text-body)]">{SERVICE_LOCATIONS[entry.locationArea].name}</td>
                            <td className="p-3.5 capitalize text-[var(--chop-text-body)]">{entry.interestType.replace(/_/g, ' ')}</td>
                            <td className="p-3.5 text-[var(--chop-muted)] max-w-xs truncate">{entry.favouriteFoodWishlist || '—'}</td>
                            <td className="p-3.5 text-[var(--chop-muted)]">{new Date(entry.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                All Marketplace Orders ({orders.length})
              </h3>

              {orders.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)]">
                  No customer orders recorded yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map(ord => (
                    <div key={ord.id} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-[var(--chop-text)]">Order #{ord.orderNumber} &bull; {ord.vendorName}</p>
                        <p className="text-[var(--chop-muted)]">Customer: {ord.customerName} ({ord.customerPhone}) &bull; {SERVICE_LOCATIONS[ord.locationArea].name}</p>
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
          )}

          {/* SERVICE AREAS TAB */}
          {activeTab === 'service-areas' && (
            <div className="space-y-6">
              <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 space-y-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Service Area Delivery Fees
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    CHOP serves strictly Ijebu Ode and Ijagun (Ogun State). Adjust delivery fees per hub below.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(['ijebu-ode', 'ijagun'] as LocationArea[]).map(area => (
                    <div key={area} className="p-5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)] space-y-3">
                      <div>
                        <span className="font-display font-bold text-sm text-[var(--chop-text)]">
                          {SERVICE_LOCATIONS[area].name}
                        </span>
                        <p className="text-[11px] text-[var(--chop-muted)] mt-0.5">
                          {area === 'ijebu-ode'
                            ? 'General service area across Ijebu Ode'
                            : 'General service area across Ijagun & TASUED'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-xs font-semibold text-[var(--chop-text)] whitespace-nowrap">
                          Base Delivery Fee (₦)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={editingFees[area]}
                          onChange={(e) => setEditingFees(prev => ({ ...prev, [area]: parseInt(e.target.value) || 0 }))}
                          className="flex-1 px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-mono font-bold text-[var(--chop-text)] focus:outline-none focus:border-[var(--chop-accent)]"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      updateServiceAreaDeliveryFee('ijebu-ode', editingFees['ijebu-ode']);
                      updateServiceAreaDeliveryFee('ijagun', editingFees.ijagun);
                      setFeeSaveNotice(true);
                      setTimeout(() => setFeeSaveNotice(false), 3000);
                    }}
                    className="py-2.5 px-6 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                  >
                    Save Delivery Fees
                  </button>
                  {feeSaveNotice && (
                    <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Fees updated successfully
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-[var(--chop-muted)] border-t border-[var(--chop-border)] pt-4">
                  Strict rule: No third city or state can be activated until local Ijebu operations reach target reliability.
                </p>
              </div>
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {activeTab === 'complaints' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Customer Complaints ({complaints.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Manage and resolve reported issues from customers and vendors.
                  </p>
                </div>
              </div>

              {complaints.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                  <MessageSquare className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                  <p className="font-bold text-[var(--chop-text)]">No Complaints Filed</p>
                  <p>Customer and vendor complaints will appear here when submitted.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {complaints.map(c => (
                    <div key={c.id} className="p-5 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-[var(--chop-text)]">{c.issueType.replace(/_/g, ' ')}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.status === 'open' ? 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300' :
                              c.status === 'resolved' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-[var(--chop-surface)] text-[var(--chop-muted)]'
                              }`}>
                              {c.status}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--chop-muted)] mt-0.5">
                            Filed by: <strong>{c.customerName}</strong> · Order #{c.orderNumber}
                          </p>
                        </div>
                        <span className="text-[11px] text-[var(--chop-muted)]">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <p className="text-xs text-[var(--chop-text-body)] bg-[var(--chop-bg)] p-3 rounded-xl">{c.description}</p>

                      {c.resolutionNotes && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl">
                          Resolution: {c.resolutionNotes}
                        </p>
                      )}

                      {c.status === 'open' && (
                        <div className="flex gap-2 pt-2 border-t border-[var(--chop-border)]">
                          <button
                            onClick={() => setResolvingComplaint(c)}
                            className="py-1.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                          >
                            Resolve Complaint
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Resolve Complaint Modal */}
              {resolvingComplaint && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                  <div className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-md w-full border border-[var(--chop-border)] shadow-xl space-y-4">
                    <h4 className="font-display font-bold text-base text-[var(--chop-text)]">
                      Resolve Complaint: {resolvingComplaint.issueType.replace(/_/g, ' ')}
                    </h4>
                    <div className="space-y-3">
                      <select
                        value={resolutionStatus}
                        onChange={(e) => setResolutionStatus(e.target.value as Complaint['status'])}
                        className="w-full px-3 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                      >
                        <option value="resolved">Mark as Resolved</option>
                        <option value="dismissed">Dismiss Complaint</option>
                      </select>
                      <textarea
                        rows={3}
                        value={resolutionNotes}
                        onChange={(e) => setResolutionNotes(e.target.value)}
                        placeholder="Resolution notes (communicated to customer)..."
                        className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => { setResolvingComplaint(null); setResolutionNotes(''); }}
                        className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          resolveComplaint(resolvingComplaint.id, resolutionStatus, resolutionNotes);
                          setResolvingComplaint(null);
                          setResolutionNotes('');
                        }}
                        className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                      >
                        Submit Resolution
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* REFUNDS TAB */}
          {activeTab === 'refunds' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                    Refund Records ({refundRecords.length})
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Process and track customer refunds for order issues.
                  </p>
                </div>
                <button
                  onClick={() => setIsProcessingRefund(true)}
                  className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                >
                  + Process Refund
                </button>
              </div>

              {refundRecords.length === 0 ? (
                <div className="text-center py-16 bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-8 text-xs text-[var(--chop-muted)] space-y-2">
                  <DollarSign className="w-8 h-8 mx-auto text-[var(--chop-muted)]/60" />
                  <p className="font-bold text-[var(--chop-text)]">No Refunds Processed</p>
                  <p>Refund transactions will be recorded here when issued.</p>
                </div>
              ) : (
                <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[var(--chop-surface)] text-[var(--chop-muted)] uppercase font-bold text-[10px]">
                        <tr>
                          <th className="p-3.5">Order #</th>
                          <th className="p-3.5">Amount</th>
                          <th className="p-3.5">Reason</th>
                          <th className="p-3.5">Processed By</th>
                          <th className="p-3.5">Date</th>
                          <th className="p-3.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--chop-border)]">
                        {refundRecords.map(r => (
                          <tr key={r.id} className="hover:bg-[var(--chop-bg)]">
                            <td className="p-3.5 font-semibold text-[var(--chop-text)]">#{r.orderNumber}</td>
                            <td className="p-3.5 font-bold text-[var(--chop-accent)]">{formatNaira(r.amount)}</td>
                            <td className="p-3.5 text-[var(--chop-muted)] max-w-xs truncate">{r.reason}</td>
                            <td className="p-3.5 text-[var(--chop-muted)]">{r.processedBy}</td>
                            <td className="p-3.5 text-[var(--chop-muted)]">{r.processedAt ? new Date(r.processedAt).toLocaleDateString() : '—'}</td>
                            <td className="p-3.5">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Process Refund Modal */}
              {isProcessingRefund && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                  <div className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-md w-full border border-[var(--chop-border)] shadow-xl space-y-4">
                    <h4 className="font-display font-bold text-base text-[var(--chop-text)]">Process Customer Refund</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[11px] font-bold text-[var(--chop-muted)] block mb-1">Order ID or Number</label>
                        <input
                          type="text"
                          value={refundOrderId}
                          onChange={(e) => setRefundOrderId(e.target.value)}
                          placeholder="e.g. CHP-123456"
                          className="w-full px-3 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-[var(--chop-muted)] block mb-1">Refund Amount (₦)</label>
                        <input
                          type="number"
                          value={refundAmount}
                          onChange={(e) => setRefundAmount(e.target.value)}
                          placeholder="e.g. 2500"
                          className="w-full px-3 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-[var(--chop-muted)] block mb-1">Reason</label>
                        <select
                          value={refundReason}
                          onChange={(e) => setRefundReason(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                        >
                          <option>Quality issue reported by customer</option>
                          <option>Order not delivered</option>
                          <option>Wrong items delivered</option>
                          <option>Vendor cancelled order</option>
                          <option>Duplicate payment</option>
                          <option>Other (see notes)</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => { setIsProcessingRefund(false); setRefundOrderId(''); setRefundAmount(''); }}
                        className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={async () => {
                          if (!refundOrderId || !refundAmount) return;
                          const matchedOrder = orders.find(o => o.orderNumber === refundOrderId || o.id === refundOrderId);
                          await processRefund({
                            orderId: matchedOrder?.id || refundOrderId,
                            orderNumber: matchedOrder?.orderNumber || refundOrderId,
                            vendorId: matchedOrder?.vendorId || '',
                            vendorName: matchedOrder?.vendorName || 'Unknown Vendor',
                            customerId: matchedOrder?.customerId || '',
                            customerName: matchedOrder?.customerName || 'Unknown Customer',
                            amount: parseFloat(refundAmount),
                            reason: refundReason,
                          });
                          setIsProcessingRefund(false);
                          setRefundOrderId('');
                          setRefundAmount('');
                        }}
                        className="py-2 px-4 rounded-xl bg-[var(--chop-accent)] text-white text-xs font-semibold hover:opacity-90"
                      >
                        Confirm Refund
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[var(--chop-text)]">
                Administrative Audit Trail
              </h3>

              <div className="bg-[var(--chop-card)] rounded-3xl border border-[var(--chop-border)] p-6 space-y-3">
                {auditLogs.map(log => (
                  <div key={log.id} className="py-2 border-b border-[var(--chop-border)] last:border-b-0 text-xs">
                    <div className="flex justify-between items-center text-[var(--chop-muted)] text-[10px]">
                      <span className="font-bold text-[var(--chop-text)]">{log.action}</span>
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-[var(--chop-text-body)] mt-0.5">{log.details}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Action Feedback Modal */}
      {actionModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-[var(--chop-card)] rounded-3xl p-6 max-w-md w-full border border-[var(--chop-border)] shadow-xl space-y-4">
            <h4 className="font-display font-bold text-base text-[var(--chop-text)] capitalize">
              {actionModalApp.action.replace(/_/g, ' ')} Application: {actionModalApp.app.businessName}
            </h4>
            <p className="text-xs text-[var(--chop-muted)]">
              Add internal review notes or feedback communicated to the vendor owner.
            </p>
            <textarea
              rows={3}
              value={adminFeedback}
              onChange={(e) => setAdminFeedback(e.target.value)}
              placeholder="e.g. Physical kitchen inspection passed at Folagbade street. Menu verified."
              className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActionModalApp(null)}
                className="py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmApplicationAction}
                className="py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
              >
                Confirm Status Change
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
