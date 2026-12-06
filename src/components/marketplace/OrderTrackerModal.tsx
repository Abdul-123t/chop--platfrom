import React, { useState, useEffect } from 'react';
import { X, Clock, AlertTriangle, Store, MapPin, CheckCircle2, MessageSquareWarning, UserPlus } from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import { Complaint, OrderStatus } from '../../types';
import { DishImage } from '../common/DishImage';

const DELIVERY_STEPS: { key: OrderStatus; label: string; description: string }[] = [
  { key: 'pending_acceptance', label: 'Order Sent', description: 'Waiting for kitchen confirmation' },
  { key: 'accepted', label: 'Accepted', description: 'Kitchen acknowledged your order' },
  { key: 'preparing', label: 'Preparing', description: 'Freshly cooking your meal' },
  { key: 'ready_for_pickup', label: 'Packaged & Ready', description: 'Waiting for vendor delivery dispatch' },
  { key: 'out_for_delivery', label: 'Out for Vendor Delivery', description: 'Kitchen dispatch is on the way to you' },
  { key: 'completed', label: 'Completed', description: 'Delivered to customer' },
];

const PICKUP_STEPS: { key: OrderStatus; label: string; description: string }[] = [
  { key: 'pending_acceptance', label: 'Order Sent', description: 'Waiting for kitchen confirmation' },
  { key: 'accepted', label: 'Accepted', description: 'Kitchen acknowledged your order' },
  { key: 'preparing', label: 'Preparing', description: 'Freshly cooking your meal' },
  { key: 'ready_for_pickup', label: 'Ready for Pickup', description: 'Packaged & ready for customer collection' },
  { key: 'completed', label: 'Collected', description: 'Picked up by customer' },
];

export const OrderTrackerModal: React.FC = () => {
  const {
    isOrderTrackerOpen,
    setIsOrderTrackerOpen,
    activeOrderToTrack,
    setActiveOrderToTrack,
    updateOrderStatus,
    submitComplaint,
    currentUser,
    openSignUp,
  } = useStore();

  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('Changed my mind');
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [issueType, setIssueType] = useState<Complaint['issueType']>('late_delivery');
  const [complaintDescription, setComplaintDescription] = useState('');
  const [complaintSubmitted, setComplaintSubmitted] = useState(false);

  useEffect(() => {
    setIsCancelling(false);
    setShowComplaintForm(false);
    setComplaintSubmitted(false);
    setComplaintDescription('');
  }, [activeOrderToTrack?.id]);

  if (!isOrderTrackerOpen || !activeOrderToTrack) return null;

  const lifecycleSteps =
    activeOrderToTrack.fulfillmentType === 'pickup' ? PICKUP_STEPS : DELIVERY_STEPS;
  const currentStepIndex = Math.max(
    0,
    lifecycleSteps.findIndex((s) => s.key === activeOrderToTrack.status)
  );
  const isCancelled = activeOrderToTrack.status === 'cancelled';

  const handleCustomerCancel = () => {
    if (activeOrderToTrack.status !== 'pending_acceptance') return;
    updateOrderStatus(
      activeOrderToTrack.id,
      'cancelled',
      `Cancelled by customer: ${cancelReason.trim() || 'No reason provided'}`
    );
    setIsCancelling(false);
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintDescription.trim()) return;
    await submitComplaint({
      orderId: activeOrderToTrack.id,
      orderNumber: activeOrderToTrack.orderNumber,
      customerId: activeOrderToTrack.customerId,
      customerName: activeOrderToTrack.customerName,
      customerPhone: activeOrderToTrack.customerPhone,
      vendorId: activeOrderToTrack.vendorId,
      vendorName: activeOrderToTrack.vendorName,
      issueType,
      description: complaintDescription.trim(),
    });
    setComplaintSubmitted(true);
    setShowComplaintForm(false);
    setComplaintDescription('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[var(--chop-bg)] rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="p-5 border-b border-[var(--chop-border)] bg-[var(--chop-card)] flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
              {activeOrderToTrack.fulfillmentType === 'pickup' ? 'Customer Pickup Tracker' : 'Vendor Delivery Tracker'}
            </span>
            <h3 className="font-display font-extrabold text-lg text-[var(--chop-text)]">
              Order #{activeOrderToTrack.orderNumber}
            </h3>
          </div>
          <button
            onClick={() => {
              setIsOrderTrackerOpen(false);
              setActiveOrderToTrack(null);
            }}
            className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">

          {/* Status Banner */}
          <div className={`p-4 rounded-2xl border ${isCancelled
            ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60 text-red-900 dark:text-red-200'
            : 'bg-[var(--chop-card)] border-[var(--chop-border)] text-[var(--chop-text)]'
            }`}>
            <div className="flex items-center gap-2 mb-1">
              {isCancelled ? (
                <AlertTriangle className="w-5 h-5 text-red-500" />
              ) : (
                <Clock className="w-5 h-5 text-[var(--chop-accent)]" />
              )}
              <h4 className="font-display font-bold text-base">
                {isCancelled ? 'Order Cancelled' : lifecycleSteps[currentStepIndex]?.label || 'Active'}
              </h4>
            </div>
            <p className="text-xs text-[var(--chop-muted)]">
              {isCancelled
                ? activeOrderToTrack.rejectionReason || 'This order was cancelled.'
                : lifecycleSteps[currentStepIndex]?.description}
            </p>
          </div>

          {/* Stepper Progress */}
          {!isCancelled && (
            <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] block mb-2">
                Order Lifecycle
              </span>

              <div className="space-y-4">
                {lifecycleSteps.map((step, idx) => {
                  const isDone = currentStepIndex >= idx;
                  const isCurrent = currentStepIndex === idx;

                  return (
                    <div key={step.key} className="flex items-start gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isCurrent
                            ? 'bg-[var(--chop-accent)] text-white ring-4 ring-[var(--chop-accent)]/20'
                            : isDone
                              ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)]'
                              : 'bg-[var(--chop-surface)] text-[var(--chop-muted)]'
                            }`}
                        >
                          {isDone ? '✓' : idx + 1}
                        </div>
                        {idx < lifecycleSteps.length - 1 && (
                          <div
                            className={`w-0.5 h-6 mt-1 ${currentStepIndex > idx ? 'bg-[var(--chop-btn-primary-bg)]' : 'bg-[var(--chop-border)]'
                              }`}
                          />
                        )}
                      </div>

                      <div className="pt-0.5">
                        <p
                          className={`text-xs font-bold ${isCurrent
                            ? 'text-[var(--chop-accent)]'
                            : isDone
                              ? 'text-[var(--chop-text)]'
                              : 'text-[var(--chop-muted)]'
                            }`}
                        >
                          {step.label}
                        </p>
                        <p className="text-[11px] text-[var(--chop-muted)]">{step.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer Cancellation (Allowed before kitchen accepts) */}
          {activeOrderToTrack.status === 'pending_acceptance' && (
            <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3 text-xs">
              {!isCancelling ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[var(--chop-text)]">Need to cancel this order?</p>
                    <p className="text-[11px] text-[var(--chop-muted)]">
                      You can cancel while the kitchen has not accepted yet.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCancelling(true)}
                    className="py-1.5 px-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60 font-semibold shrink-0 hover:opacity-90"
                  >
                    Cancel Order
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <label className="block font-semibold text-[var(--chop-text)]">
                    Reason for cancellation
                  </label>
                  <input
                    type="text"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsCancelling(false)}
                      className="py-1.5 px-3 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] font-semibold"
                    >
                      Keep Order
                    </button>
                    <button
                      type="button"
                      onClick={handleCustomerCancel}
                      className="py-1.5 px-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700"
                    >
                      Confirm Cancellation
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Order Details & Summary */}
          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] block">
              Items &amp; Kitchen
            </span>

            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--chop-text)] pb-2 border-b border-[var(--chop-border)]">
              <Store className="w-4 h-4 text-[var(--chop-accent)]" />
              <span>{activeOrderToTrack.vendorName}</span>
              <span className="text-[var(--chop-muted)] font-normal">
                ({SERVICE_LOCATIONS[activeOrderToTrack.locationArea].name})
              </span>
            </div>

            <div className="space-y-2.5">
              {activeOrderToTrack.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0">
                      <DishImage
                        src={item.imageUrl}
                        alt={item.imageAlt || item.name}
                        variant="thumb"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="font-semibold text-[var(--chop-text-body)] block truncate">{item.quantity}x {item.name}</span>
                      {item.selectedOptions && item.selectedOptions.length > 0 && (
                        <p className="text-[10px] text-[var(--chop-muted)] truncate">
                          {item.selectedOptions.map(o => o.choiceName).join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="font-medium text-[var(--chop-text-body)] shrink-0">{formatNaira(item.itemTotal)}</span>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-[var(--chop-border)] space-y-1 text-xs">
              <div className="flex justify-between text-[var(--chop-muted)]">
                <span>
                  {activeOrderToTrack.fulfillmentType === 'pickup' ? 'Customer Pickup' : 'Vendor Delivery Fee'}
                </span>
                <span>{formatNaira(activeOrderToTrack.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-display font-bold text-sm text-[var(--chop-text)] pt-1">
                <span>Total</span>
                <span className="text-[var(--chop-accent)]">{formatNaira(activeOrderToTrack.total)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Details */}
          {activeOrderToTrack.deliveryDetails && (
            <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1 text-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] block mb-1">
                Delivery Destination
              </span>
              <div className="flex items-start gap-1.5 text-[var(--chop-text-body)]">
                <MapPin className="w-3.5 h-3.5 text-[var(--chop-accent)] mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">{activeOrderToTrack.deliveryDetails.street}</p>
                  {activeOrderToTrack.deliveryDetails.hostelOrBuilding && (
                    <p className="text-[var(--chop-muted)]">{activeOrderToTrack.deliveryDetails.hostelOrBuilding}</p>
                  )}
                  <p className="text-[var(--chop-muted)]">Landmark: {activeOrderToTrack.deliveryDetails.landmark}</p>
                </div>
              </div>
            </div>
          )}

          {/* Customer Issue Reporting */}
          <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-3 text-xs">
            {complaintSubmitted ? (
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Issue submitted. CHOP operations will review this order in the Control Centre.</span>
              </div>
            ) : !showComplaintForm ? (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[var(--chop-text)]">Something wrong with this order?</p>
                  <p className="text-[11px] text-[var(--chop-muted)]">
                    Report missing items, quality problems, or late fulfillment.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowComplaintForm(true)}
                  className="py-1.5 px-3 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold shrink-0 hover:opacity-90 inline-flex items-center gap-1"
                >
                  <MessageSquareWarning className="w-3.5 h-3.5 text-[var(--chop-accent)]" />
                  <span>Report Issue</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleComplaintSubmit} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[var(--chop-text)]">Report Order Issue</span>
                  <button
                    type="button"
                    onClick={() => setShowComplaintForm(false)}
                    className="text-[11px] text-[var(--chop-muted)] hover:underline"
                  >
                    Close
                  </button>
                </div>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value as Complaint['issueType'])}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                >
                  <option value="late_delivery">Delayed preparation / vendor delivery</option>
                  <option value="missing_item">Missing item</option>
                  <option value="quality_issue">Food quality / packaging issue</option>
                  <option value="other">Other issue</option>
                </select>
                <textarea
                  rows={2}
                  required
                  value={complaintDescription}
                  onChange={(e) => setComplaintDescription(e.target.value)}
                  placeholder="Describe what happened so CHOP can step in..."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold hover:opacity-90"
                >
                  Submit Issue Report
                </button>
              </form>
            )}
          </div>

          {/* Optional Post-Order Guest Account Conversion */}
          {!currentUser && (
            <div className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-[var(--chop-text)]">
                  Create your CHOP account to save your favourites and make your next order easier.
                </p>
                <p className="text-[11px] text-[var(--chop-muted)]">
                  Optional — takes under a minute with Google or email.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const guestEmail = activeOrderToTrack.customerEmail;
                  setIsOrderTrackerOpen(false);
                  openSignUp(guestEmail);
                }}
                className="py-2 px-3.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] font-semibold shrink-0 hover:opacity-90 inline-flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#C45B3A]" />
                <span>Create Account</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
