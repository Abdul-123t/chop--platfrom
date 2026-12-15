import { Badge } from '../../../components/ui/Badge';
import { mutedText } from '../../../components/ui/styles';
import type { AdminVendor } from '../../model/vendors';
import { CardRow } from '../../shared/CardRow';
import type { Column } from '../../shared/ResponsiveList';
import { formatDate } from '../../utils/format';
import { VendorStateBadge } from './VendorStateBadge';
import { ratingLabel } from './vendorStatus';

export const VENDOR_COLUMNS: Column<AdminVendor>[] = [
  {
    header: 'Vendor',
    cell: (vendor) => (
      <>
        <div className="font-semibold">{vendor.businessName}</div>
        <div className={`text-[12px] ${mutedText}`}>
          {vendor.ownerName} · {vendor.area}
        </div>
      </>
    ),
  },
  {
    header: 'Status',
    cell: (vendor) => (
      <div className="flex flex-wrap gap-1">
        <VendorStateBadge vendor={vendor} />
        {vendor.activated && !vendor.acceptingOrders && <Badge>Orders off</Badge>}
      </div>
    ),
  },
  { header: 'Rating', cell: (vendor) => <span className="whitespace-nowrap">{ratingLabel(vendor)}</span> },
  { header: 'Orders', className: 'text-right tabular-nums', cell: (vendor) => vendor.orderCount.toLocaleString() },
  { header: 'Items', className: 'text-right tabular-nums', cell: (vendor) => vendor.itemCount.toLocaleString() },
  {
    header: 'Contact',
    cell: (vendor) => (
      <>
        <div className="tabular-nums">{vendor.phone}</div>
        {vendor.email && <div className={`text-[12px] break-all ${mutedText}`}>{vendor.email}</div>}
      </>
    ),
  },
  {
    header: 'Joined',
    cell: (vendor) => <span className={`whitespace-nowrap ${mutedText}`}>{formatDate(vendor.createdAt)}</span>,
  },
];

export function VendorCard({ vendor }: { vendor: AdminVendor }) {
  return (
    <CardRow
      title={vendor.businessName}
      subtitle={`${vendor.ownerName} · ${vendor.area}`}
      aside={ratingLabel(vendor)}
      badges={
        <>
          <VendorStateBadge vendor={vendor} />
          {vendor.activated && !vendor.acceptingOrders && <Badge>Orders off</Badge>}
        </>
      }
      meta={`${vendor.orderCount.toLocaleString()} orders · ${vendor.itemCount.toLocaleString()} items · ${vendor.phone}`}
    />
  );
}
