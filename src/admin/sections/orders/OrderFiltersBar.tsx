import type { OrderFilters, OrderStatusFilter } from '../../model/orders';
import type { AdminVendor } from '../../model/vendors';
import { FilterSelect } from '../../shared/FilterSelect';
import { SearchField } from '../../shared/SearchField';
import { STATUS_FILTERS } from './orderMeta';

interface OrderFiltersBarProps {
  filters: OrderFilters;
  onChange: (filters: OrderFilters) => void;
  vendors: AdminVendor[];
}

export function OrderFiltersBar({ filters, onChange, vendors }: OrderFiltersBarProps) {
  const vendorOptions = [
    { value: '', label: 'All vendors' },
    ...vendors.map((vendor) => ({ value: vendor.id, label: vendor.businessName })),
  ];
  if (filters.vendorId && !vendors.some((vendor) => vendor.id === filters.vendorId)) {
    vendorOptions.push({ value: filters.vendorId, label: 'Selected vendor' });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchField
        label="Search orders"
        placeholder="Order code, customer, phone, vendor"
        value={filters.q}
        onChange={(q) => onChange({ ...filters, q })}
      />
      <FilterSelect<OrderStatusFilter>
        label="Filter by status"
        value={filters.status}
        options={STATUS_FILTERS}
        onChange={(status) => onChange({ ...filters, status })}
      />
      <FilterSelect<string>
        label="Filter by vendor"
        value={filters.vendorId}
        options={vendorOptions}
        onChange={(vendorId) => onChange({ ...filters, vendorId })}
      />
    </div>
  );
}
