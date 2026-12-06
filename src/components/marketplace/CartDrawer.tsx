import React, { useState } from 'react';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MapPin,
  CreditCard,
  Building,
  Phone,
  User,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import { LocationArea } from '../../types';
import { DishImage } from '../common/DishImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartSubtotal,
    serviceAreaFees,
    approvedVendors,
    currentUser,
    savedAddresses,
    selectedLocation,
    placeOrder,
  } = useStore();

  const cartVendor = cart.length > 0 ? approvedVendors.find(v => v.id === cart[0].vendorId) : undefined;
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>(() =>
    cartVendor && !cartVendor.deliveryAvailable && cartVendor.pickupAvailable ? 'pickup' : 'delivery'
  );
  const [orderLocation, setOrderLocation] = useState<LocationArea>(
    selectedLocation === 'ijagun' ? 'ijagun' : 'ijebu-ode'
  );

  // Sync valid fulfillment mode when cart vendor changes
  React.useEffect(() => {
    if (!cartVendor) return;
    if (!cartVendor.deliveryAvailable && cartVendor.pickupAvailable) {
      setFulfillmentType('pickup');
    } else if (cartVendor.deliveryAvailable && !cartVendor.pickupAvailable) {
      setFulfillmentType('delivery');
    }
    if (
      cartVendor.deliveryAreas &&
      cartVendor.deliveryAreas.length > 0 &&
      !cartVendor.deliveryAreas.includes(orderLocation)
    ) {
      setOrderLocation(cartVendor.deliveryAreas[0]);
    }
  }, [cartVendor?.id]);

  // Form Fields (auto-seeded from signed-in customer profile when empty)
  const [customerName, setCustomerName] = useState(currentUser?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [street, setStreet] = useState('');
  const [hostelOrBuilding, setHostelOrBuilding] = useState('');
  const [landmark, setLandmark] = useState('');
  const [directions, setDirections] = useState('');
  const paymentMethod = 'cash_on_delivery' as const;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  React.useEffect(() => {
    if (!isCartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  const vendorOverrideFee = cartVendor?.vendorDeliveryFee;
  const ijebuFee =
    vendorOverrideFee !== undefined
      ? vendorOverrideFee
      : serviceAreaFees['ijebu-ode'] ?? SERVICE_LOCATIONS['ijebu-ode'].deliveryBaseFee;
  const ijagunFee =
    vendorOverrideFee !== undefined
      ? vendorOverrideFee
      : serviceAreaFees.ijagun ?? SERVICE_LOCATIONS.ijagun.deliveryBaseFee;
  const currentDeliveryCharge = fulfillmentType === 'delivery'
    ? (orderLocation === 'ijagun' ? ijagunFee : ijebuFee)
    : 0;
  const currentTotal = cartSubtotal + currentDeliveryCharge;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (!customerName.trim() || !customerPhone.trim()) {
      setErrorMsg('Please enter customer name and phone number.');
      return;
    }

    if (fulfillmentType === 'delivery') {
      if (!street.trim() || !landmark.trim()) {
        setErrorMsg('Please provide your street/address and a recognisable landmark for delivery.');
        return;
      }
    }

    try {
      setIsSubmitting(true);
      await placeOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || `${customerPhone.trim()}@customer.chop.ng`,
        fulfillmentType,
        locationArea: orderLocation,
        deliveryDetails: fulfillmentType === 'delivery' ? {
          street: street.trim(),
          hostelOrBuilding: hostelOrBuilding.trim() || undefined,
          landmark: landmark.trim(),
          directions: directions.trim() || undefined,
          recipientName: customerName.trim(),
          recipientPhone: customerPhone.trim(),
        } : undefined,
        paymentMethod,
      });

      setIsCartDrawerOpen(false);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-full sm:max-w-lg lg:max-w-xl bg-[var(--chop-bg)] h-full shadow-2xl flex flex-col border-l border-[var(--chop-border)] overflow-hidden animate-in slide-in-from-right duration-250">

        {/* Drawer Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--chop-border)] bg-[var(--chop-card)]">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[var(--chop-accent)]" />
            <span className="font-display font-extrabold text-lg text-[var(--chop-text)]">
              Your Cart
            </span>
            <span className="text-xs text-[var(--chop-muted)]">
              ({cart.reduce((a, b) => a + b.quantity, 0)} items)
            </span>
          </div>
          <button
            type="button"
            aria-label="Close cart drawer"
            onClick={() => setIsCartDrawerOpen(false)}
            className="p-1.5 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">

          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-center justify-center mx-auto text-[var(--chop-muted)]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-display text-base font-semibold text-[var(--chop-text)]">
                Your cart is empty
              </p>
              <p className="text-xs text-[var(--chop-muted)] max-w-xs mx-auto">
                Explore local categories and approved kitchens to start building your meal.
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                    Kitchen: {cart[0].vendorName}
                  </span>
                  <button
                    onClick={clearCart}
                    className="text-xs text-[var(--chop-muted)] hover:text-red-500 transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                {cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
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
                          <span className="text-xs font-semibold text-[var(--chop-accent)]">
                            {formatNaira(item.unitPrice)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="text-[var(--chop-muted)] hover:text-red-500 p-1 shrink-0"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Customizations display */}
                    {item.selectedOptions && item.selectedOptions.length > 0 && (
                      <div className="text-[11px] text-[var(--chop-muted)] bg-[var(--chop-bg)] p-2 rounded-lg space-y-0.5">
                        {item.selectedOptions.map((opt, i) => (
                          <div key={i} className="flex justify-between">
                            <span>{opt.optionName}: {opt.choiceName}</span>
                            {opt.priceDelta > 0 && <span>+{formatNaira(opt.priceDelta)}</span>}
                          </div>
                        ))}
                      </div>
                    )}

                    {item.specialInstructions && (
                      <p className="text-[11px] italic text-[var(--chop-muted)]">
                        Note: &ldquo;{item.specialInstructions}&rdquo;
                      </p>
                    )}

                    {/* Quantity Selector & Item Total */}
                    <div className="flex items-center justify-between pt-2 border-t border-[var(--chop-border)]">
                      <div className="flex items-center gap-2 bg-[var(--chop-surface)] rounded-lg p-1">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${item.name}`}
                          onClick={() => updateCartQuantity(item.cartItemId, -1)}
                          className="p-1 rounded bg-[var(--chop-card)] text-[var(--chop-text)] hover:opacity-80"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1.5 text-[var(--chop-text)]">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${item.name}`}
                          onClick={() => updateCartQuantity(item.cartItemId, 1)}
                          className="p-1 rounded bg-[var(--chop-card)] text-[var(--chop-text)] hover:opacity-80"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-display font-bold text-sm text-[var(--chop-text)]">
                        {formatNaira(item.itemTotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-4 pt-4 border-t border-[var(--chop-border)]">
                <h3 className="font-display text-sm font-bold text-[var(--chop-text)]">
                  Fulfillment &amp; Delivery Details
                </h3>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Fulfillment Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={cartVendor ? !cartVendor.deliveryAvailable : false}
                    onClick={() => setFulfillmentType('delivery')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all disabled:opacity-40 ${fulfillmentType === 'delivery'
                      ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                      : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                      }`}
                  >
                    Vendor Delivery
                  </button>
                  <button
                    type="button"
                    disabled={cartVendor ? !cartVendor.pickupAvailable : false}
                    onClick={() => setFulfillmentType('pickup')}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all disabled:opacity-40 ${fulfillmentType === 'pickup'
                      ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                      : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                      }`}
                  >
                    Customer Pickup
                  </button>
                </div>

                {/* Vendor Fulfillment Note */}
                {fulfillmentType === 'delivery' && cartVendor?.deliveryConditions && (
                  <p className="text-[11px] text-[var(--chop-muted)] bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-xl p-2.5">
                    Vendor delivery note: {cartVendor.deliveryConditions}
                  </p>
                )}
                {fulfillmentType === 'pickup' && (
                  <div className="text-[11px] text-[var(--chop-muted)] bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-xl p-2.5 space-y-0.5">
                    <span className="font-semibold text-[var(--chop-text)] block">Customer Pickup Point</span>
                    <p>{cartVendor?.address} ({cartVendor?.landmark})</p>
                    {cartVendor?.pickupInstructions && <p>{cartVendor.pickupInstructions}</p>}
                  </div>
                )}

                {/* Location Area Selection */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] mb-1">
                    Service Area <span className="text-[var(--chop-accent)]">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={
                        fulfillmentType === 'delivery' &&
                        Boolean(cartVendor?.deliveryAreas?.length && !cartVendor.deliveryAreas.includes('ijebu-ode'))
                      }
                      onClick={() => setOrderLocation('ijebu-ode')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border disabled:opacity-40 ${orderLocation === 'ijebu-ode'
                        ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                        : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                        }`}
                    >
                      Ijebu Ode ({fulfillmentType === 'delivery' ? formatNaira(ijebuFee) : '₦0'})
                    </button>
                    <button
                      type="button"
                      disabled={
                        fulfillmentType === 'delivery' &&
                        Boolean(cartVendor?.deliveryAreas?.length && !cartVendor.deliveryAreas.includes('ijagun'))
                      }
                      onClick={() => setOrderLocation('ijagun')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border disabled:opacity-40 ${orderLocation === 'ijagun'
                        ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                        : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
                        }`}
                    >
                      Ijagun ({fulfillmentType === 'delivery' ? formatNaira(ijagunFee) : '₦0'})
                    </button>
                  </div>
                </div>

                {/* Customer Details */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                      Full Name <span className="text-[var(--chop-accent)]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Bukola"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                      Phone Number <span className="text-[var(--chop-accent)]">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="080 000 0000"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Saved Address Quick Fill (when available) */}
                {fulfillmentType === 'delivery' && savedAddresses.length > 0 && (
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">
                      Use Saved Address
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {savedAddresses.map(addr => (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() => {
                            setOrderLocation(addr.locationArea);
                            setStreet(addr.street);
                            setHostelOrBuilding(addr.hostelOrBuilding || '');
                            setLandmark(addr.landmark);
                            setDirections(addr.directions || '');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[var(--chop-card)] border border-[var(--chop-border)] text-[11px] font-medium text-[var(--chop-text)] hover:border-[var(--chop-text)]"
                        >
                          {addr.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Specific Delivery Address Fields (only for delivery) */}
                {fulfillmentType === 'delivery' && (
                  <div className="space-y-2.5 p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Street Address / Building <span className="text-[var(--chop-accent)]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="e.g. 14 Folagbade Street or New Road"
                        className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Hostel / Estate / Room (if applicable)
                      </label>
                      <input
                        type="text"
                        value={hostelOrBuilding}
                        onChange={(e) => setHostelOrBuilding(e.target.value)}
                        placeholder="e.g. Harmony Villa Hostel, Room 12"
                        className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1">
                        Recognisable Landmark <span className="text-[var(--chop-accent)]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="e.g. Opposite Bovas Filling Station / Near TASUED Gate"
                        className="w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Payment Instructions (Supported Backend Method) */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] mb-1">
                    Payment Arrangement
                  </label>
                  <div className="p-3 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs space-y-1">
                    <span className="font-semibold text-[var(--chop-text)] block">
                      Pay on Delivery / Collection
                    </span>
                    <p className="text-[11px] text-[var(--chop-muted)]">
                      Pay cash or via verified transfer on delivery or collection once the kitchen confirms your order.
                    </p>
                  </div>
                </div>

                {/* Pricing Summary */}
                <div className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-1.5 text-xs">
                  <div className="flex justify-between text-[var(--chop-muted)]">
                    <span>Items Subtotal</span>
                    <span>{formatNaira(cartSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[var(--chop-muted)]">
                    <span>
                      {fulfillmentType === 'delivery' ? `Vendor Delivery Fee (${SERVICE_LOCATIONS[orderLocation].name})` : 'Customer Pickup'}
                    </span>
                    <span>{formatNaira(currentDeliveryCharge)}</span>
                  </div>
                  <div className="flex justify-between font-display font-bold text-base text-[var(--chop-text)] pt-2 border-t border-[var(--chop-border)]">
                    <span>Total Payable</span>
                    <span className="text-[var(--chop-accent)]">{formatNaira(currentTotal)}</span>
                  </div>
                </div>

                {/* Submit Order */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Confirming Order...</span>
                  ) : (
                    <span>Place Order &bull; {formatNaira(currentTotal)}</span>
                  )}
                </button>
              </form>
            </>
          )}

        </div>

      </div>
    </div>
  );
};
