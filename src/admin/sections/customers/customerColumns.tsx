import { Badge } from '../../../components/ui/Badge';
import { mutedText } from '../../../components/ui/styles';
import type { AdminCustomer } from '../../model/customers';
import { CardRow } from '../../shared/CardRow';
import type { Column } from '../../shared/ResponsiveList';
import { formatDate, formatDateTime } from '../../utils/format';
import { naira } from '../../utils/money';

export function CustomerBadges({ customer }: { customer: AdminCustomer }) {
  return (
    <>
      {customer.suspended && <Badge tone="red">Suspended</Badge>}
      {customer.email && (
        <Badge tone={customer.emailVerified ? 'green' : 'neutral'}>{customer.emailVerified ? 'Email verified' : 'Email unverified'}</Badge>
      )}
    </>
  );
}

export const CUSTOMER_COLUMNS: Column<AdminCustomer>[] = [
  {
    header: 'Customer',
    cell: (customer) => (
      <>
        <div className="font-semibold">{customer.fullName || customer.displayName || '—'}</div>
        {customer.username && <div className={`text-[12px] ${mutedText}`}>@{customer.username}</div>}
      </>
    ),
  },
  {
    header: 'Contact',
    cell: (customer) => (
      <>
        {customer.email && <div className="break-all">{customer.email}</div>}
        {customer.phone && <div className={`text-[12px] tabular-nums ${mutedText}`}>{customer.phone}</div>}
      </>
    ),
  },
  {
    header: 'Status',
    cell: (customer) => (
      <div className="flex flex-wrap gap-1">
        <CustomerBadges customer={customer} />
        {!customer.suspended && !customer.email && <Badge>Phone only</Badge>}
      </div>
    ),
  },
  { header: 'Orders', className: 'text-right tabular-nums', cell: (customer) => customer.orderCount.toLocaleString() },
  { header: 'Spent', className: 'text-right tabular-nums whitespace-nowrap', cell: (customer) => naira(customer.totalSpent) },
  {
    header: 'Last login',
    cell: (customer) => (
      <span className={`whitespace-nowrap ${mutedText}`}>{customer.lastLoginAt ? formatDateTime(customer.lastLoginAt) : 'Never'}</span>
    ),
  },
  {
    header: 'Joined',
    cell: (customer) => <span className={`whitespace-nowrap ${mutedText}`}>{formatDate(customer.createdAt)}</span>,
  },
];

export function CustomerCard({ customer }: { customer: AdminCustomer }) {
  return (
    <CardRow
      title={customer.fullName || customer.displayName || '—'}
      subtitle={[customer.email, customer.phone].filter(Boolean).join(' · ')}
      aside={naira(customer.totalSpent)}
      badges={<CustomerBadges customer={customer} />}
      meta={`${customer.orderCount.toLocaleString()} orders · last login ${customer.lastLoginAt ? formatDateTime(customer.lastLoginAt) : 'never'}`}
    />
  );
}
