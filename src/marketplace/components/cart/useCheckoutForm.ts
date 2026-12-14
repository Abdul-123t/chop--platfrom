import { useEffect, useState } from 'react';
import { isEmail, isPhone } from '../../lib/authRules';
import type { CheckoutInput } from '../../lib/store/buildOrderRequest';
import type { CustomerAddress, CustomerUser, LocationArea, PublicConfig, Vendor } from '../../types';
import type { PaymentChoiceValue } from './PaymentChoice';

export function useCheckoutForm(vendor: Vendor | undefined, user: CustomerUser | null, addresses: CustomerAddress[], area: LocationArea, config: PublicConfig) {
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [orderLocation, setOrderLocation] = useState<LocationArea>(area);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [street, setStreet] = useState('');
  const [building, setBuilding] = useState('');
  const [landmark, setLandmark] = useState('');
  const [directions, setDirections] = useState('');
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<PaymentChoiceValue>(config.payOnDelivery ? 'pay_on_delivery' : 'online');

  useEffect(() => {
    if (!user) return;
    setName((current) => current || user.fullName || user.displayName);
    setPhone((current) => current || user.phone);
    setEmail((current) => current || user.email);
  }, [user]);

  useEffect(() => {
    const preferred = addresses.find((entry) => entry.isDefault) ?? addresses[0];
    if (!preferred) return;
    setStreet((current) => current || preferred.street);
    setBuilding((current) => current || preferred.hostelOrBuilding || '');
    setLandmark((current) => current || preferred.landmark);
    setDirections((current) => current || preferred.directions || '');
    setOrderLocation(preferred.locationArea);
  }, [addresses]);

  useEffect(() => {
    if (!vendor) return;
    if (!vendor.deliveryAvailable && vendor.pickupAvailable) setFulfillment('pickup');
    if (vendor.deliveryAvailable && !vendor.pickupAvailable) setFulfillment('delivery');
    const areas = vendor.deliveryAreas ?? [];
    if (areas.length > 0 && !areas.includes(orderLocation)) setOrderLocation(areas[0]);
  }, [vendor?.id]);

  useEffect(() => {
    if (payment === 'online' && !config.onlinePayment && config.payOnDelivery) setPayment('pay_on_delivery');
    if (payment === 'pay_on_delivery' && !config.payOnDelivery && config.onlinePayment) setPayment('online');
  }, [config.onlinePayment, config.payOnDelivery, payment]);

  const applyAddress = (address: CustomerAddress) => {
    setOrderLocation(address.locationArea);
    setStreet(address.street);
    setBuilding(address.hostelOrBuilding ?? '');
    setLandmark(address.landmark);
    setDirections(address.directions ?? '');
  };

  const validate = (): string | null => {
    if (name.trim().length < 2) return 'Enter your name.';
    if (!isPhone(phone)) return 'Enter a valid WhatsApp number so the kitchen can reach you.';
    if (email.trim() && !isEmail(email)) return 'Enter a valid email address or leave it empty.';
    if (fulfillment === 'delivery' && (street.trim().length < 2 || landmark.trim().length < 2)) {
      return 'Add your street or hostel and a landmark for delivery.';
    }
    return null;
  };

  const toInput = (): CheckoutInput => ({
    customerName: name.trim(),
    customerPhone: phone.trim(),
    customerEmail: email.trim().toLowerCase(),
    fulfillmentType: fulfillment,
    locationArea: orderLocation,
    deliveryDetails:
      fulfillment === 'delivery'
        ? { street: street.trim(), hostelOrBuilding: building.trim() || undefined, landmark: landmark.trim(), directions: directions.trim() || undefined }
        : undefined,
    note: note.trim(),
    paymentMethod: payment,
  });

  return {
    fields: { fulfillment, orderLocation, name, phone, email, street, building, landmark, directions, note, payment },
    set: { setFulfillment, setOrderLocation, setName, setPhone, setEmail, setStreet, setBuilding, setLandmark, setDirections, setNote, setPayment },
    applyAddress,
    validate,
    toInput,
  };
}
