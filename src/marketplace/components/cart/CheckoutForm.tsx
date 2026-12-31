import React, { useState } from 'react';
import { AlertCircle, PauseCircle } from 'lucide-react';
import { formatNaira, SERVICE_LOCATIONS } from '../../lib/constants';
import { useStore } from '../../lib/store';
import type { LocationArea } from '../../types';
import { errorBox, inputClass, labelClass, noticeBox, segmentClass } from '../common/styles';
import { CheckoutTotals } from './CheckoutTotals';
import { DeliveryFields } from './DeliveryFields';
import { PaymentChoice } from './PaymentChoice';
import { useCheckoutForm } from './useCheckoutForm';

const AREAS: LocationArea[] = ['ijebu-ode', 'ijagun'];

export const CheckoutForm: React.FC = () => {
  const { cartVendor: vendor, currentUser, savedAddresses, selectedLocation, config, cartSubtotal, placeOrder } = useStore();
  const form = useCheckoutForm(vendor, currentUser, savedAddresses, selectedLocation, config);
  const { fields, set } = form;
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const delivery = fields.fulfillment === 'delivery';
  const deliveryFee = vendor?.vendorDeliveryFee ?? 0;
  const total = cartSubtotal + (delivery ? deliveryFee : 0) + config.serviceFee;
  const belowMinimum = Boolean(vendor && vendor.minimumOrder > 0 && cartSubtotal < vendor.minimumOrder);
  const vendorClosed = Boolean(vendor && (!vendor.isOpen || vendor.isPaused));
  const blocked = config.orderingPaused || !vendor || vendorClosed || belowMinimum || (!config.payOnDelivery && !config.onlinePayment);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || blocked) return;
    setError('');
    const problem = form.validate();
    if (problem) {
      setError(problem);
      return;
    }
    setSubmitting(true);
    try {
      await placeOrder(form.toInput());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not place your order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3.5 pt-4 border-t border-[var(--chop-border)]" noValidate>
      <h3 className="font-display text-sm font-bold text-[var(--chop-text)]">Fulfilment &amp; Delivery Details</h3>

      {config.orderingPaused && (
        <div className={noticeBox}>
          <PauseCircle className="w-4 h-4 shrink-0" />
          <span>Ordering on CHOP is paused for a moment. Your bag is saved, so try again shortly.</span>
        </div>
      )}
      {!vendor && <div className={noticeBox}>This kitchen is not on CHOP right now. Clear your bag to order elsewhere.</div>}
      {vendorClosed && <div className={noticeBox}>{vendor?.businessName} is not taking orders right now.</div>}
      {belowMinimum && vendor && <div className={noticeBox}>Minimum order at {vendor.businessName} is {formatNaira(vendor.minimumOrder)}. Add a bit more to continue.</div>}
      {error && (
        <div className={errorBox} role="alert">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={vendor ? !vendor.deliveryAvailable : false} onClick={() => set.setFulfillment('delivery')} className={segmentClass(delivery)}>
          Vendor Delivery
        </button>
        <button type="button" disabled={vendor ? !vendor.pickupAvailable : false} onClick={() => set.setFulfillment('pickup')} className={segmentClass(!delivery)}>
          Customer Pickup
        </button>
      </div>

      {delivery && vendor?.deliveryConditions && (
        <p className="text-[11px] text-[var(--chop-muted)] bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-xl p-2.5">Vendor delivery note: {vendor.deliveryConditions}</p>
      )}
      {!delivery && (
        <div className="text-[11px] text-[var(--chop-muted)] bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-xl p-2.5 space-y-0.5">
          <span className="font-semibold text-[var(--chop-text)] block">Customer Pickup Point</span>
          <p>{vendor?.address || 'The kitchen shares the pickup point when it accepts.'}</p>
          {vendor?.pickupInstructions && <p>{vendor.pickupInstructions}</p>}
        </div>
      )}

      {delivery && (
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)] mb-1">
            Delivery Area <span className="text-[var(--chop-accent)]">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2">
            {AREAS.map((area) => {
              const served = !vendor?.deliveryAreas?.length || vendor.deliveryAreas.includes(area);
              return (
                <button key={area} type="button" disabled={!served} onClick={() => set.setOrderLocation(area)} className={segmentClass(fields.orderLocation === area)}>
                  {SERVICE_LOCATIONS[area].name}
                  {!served ? ' · not served' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label className={labelClass} htmlFor="checkout-name">
            Full Name <span className="text-[var(--chop-accent)]">*</span>
          </label>
          <input id="checkout-name" autoComplete="name" value={fields.name} onChange={(e) => set.setName(e.target.value)} placeholder="e.g. Bukola" className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="checkout-phone">
            WhatsApp Number <span className="text-[var(--chop-accent)]">*</span>
          </label>
          <input id="checkout-phone" type="tel" autoComplete="tel" value={fields.phone} onChange={(e) => set.setPhone(e.target.value)} placeholder="080 000 0000" className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="checkout-email">
          Email for receipts
        </label>
        <input id="checkout-email" type="email" autoComplete="email" value={fields.email} onChange={(e) => set.setEmail(e.target.value)} placeholder="Optional" className={inputClass} />
      </div>

      {delivery && (
        <DeliveryFields
          street={fields.street}
          building={fields.building}
          landmark={fields.landmark}
          directions={fields.directions}
          onStreet={set.setStreet}
          onBuilding={set.setBuilding}
          onLandmark={set.setLandmark}
          onDirections={set.setDirections}
          addresses={savedAddresses}
          onUseAddress={form.applyAddress}
        />
      )}

      <div>
        <label className={labelClass} htmlFor="checkout-note">
          Note for the kitchen
        </label>
        <input id="checkout-note" maxLength={200} value={fields.note} onChange={(e) => set.setNote(e.target.value)} placeholder="Optional" className={inputClass} />
      </div>

      <PaymentChoice value={fields.payment} onChange={set.setPayment} payOnDelivery={config.payOnDelivery} online={config.onlinePayment} />

      <CheckoutTotals subtotal={cartSubtotal} deliveryFee={deliveryFee} serviceFee={config.serviceFee} delivery={delivery} />

      <button
        type="submit"
        disabled={submitting || blocked}
        className="w-full min-h-[46px] py-3.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {submitting
          ? fields.payment === 'online'
            ? 'Opening secure checkout…'
            : 'Confirming Order…'
          : `${fields.payment === 'online' ? 'Pay & Place Order' : 'Place Order'} • ${formatNaira(total)}`}
      </button>
    </form>
  );
};
