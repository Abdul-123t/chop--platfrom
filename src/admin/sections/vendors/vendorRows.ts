import type { DetailRow } from '../../components/DetailList';
import type { AdminVendorBase } from '../../model/vendors';
import { naira } from '../../utils/money';

const AREAS: Record<string, string> = { 'ijebu-ode': 'Ijebu Ode', ijagun: 'Ijagun' };

export function profileRows(vendor: AdminVendorBase): DetailRow[] {
  const fulfilment = [vendor.offersDelivery ? 'Delivery' : '', vendor.offersPickup ? 'Pickup' : ''].filter(Boolean).join(', ');
  return [
    ['Owner', vendor.ownerName],
    ['Phone', vendor.phone],
    ['Email', vendor.email],
    ['Category', vendor.category],
    ['Type', vendor.vendorType],
    ['Area', vendor.area],
    ['Address', vendor.address],
    ['Fulfilment', fulfilment || 'None'],
    ['Delivers to', vendor.deliveryAreas.map((area) => AREAS[area] ?? area).join(', ')],
    ['Delivery fee', vendor.offersDelivery ? naira(vendor.deliveryFee) : ''],
    ['Minimum order', vendor.minimumOrder > 0 ? naira(vendor.minimumOrder) : ''],
    ['Taking orders', vendor.acceptingOrders ? (vendor.isOpen ? 'Yes, open now' : 'Yes, closed now') : 'Switched off'],
  ];
}
