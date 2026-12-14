import { useCallback, useState } from 'react';
import { UserRound } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { adminOpsApi } from '../../../services/api/adminOps';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { AdminCustomer } from '../../model/customers';
import { KpiGrid, KpiTile } from '../../shared/KpiTile';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { SearchField } from '../../shared/SearchField';
import { naira } from '../../utils/money';
import { CustomerSheet } from './CustomerSheet';
import { CUSTOMER_COLUMNS, CustomerCard } from './customerColumns';

function stats(customers: AdminCustomer[]) {
  const ordering = customers.filter((customer) => customer.orderCount > 0);
  const spent = customers.reduce((sum, customer) => sum + customer.totalSpent, 0);
  return {
    total: customers.length,
    verified: customers.filter((customer) => customer.emailVerified).length,
    ordering: ordering.length,
    spent,
    average: ordering.length > 0 ? spent / ordering.length : 0,
    suspended: customers.filter((customer) => customer.suspended).length,
  };
}

export function CustomersSection() {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const q = useDebouncedValue(search.trim());
  const loader = useCallback(
    (token: string, signal: AbortSignal) => adminOpsApi.customers(token, q, signal).then((result) => result.customers),
    [q]
  );
  const customers = useAdminQuery(loader, 'customers');
  const list = customers.data ?? [];
  const summary = stats(list);
  const open = list.find((customer) => customer.id === openId) ?? null;

  const handleUpdated = (updated: AdminCustomer) => {
    customers.setData((current) => current?.map((customer) => (customer.id === updated.id ? updated : customer)) ?? current);
  };

  return (
    <>
      {customers.data && !q && (
        <KpiGrid>
          <KpiTile label="Customers" value={summary.total.toLocaleString()} />
          <KpiTile label="Have ordered" value={summary.ordering.toLocaleString()} accent />
          <KpiTile label="Email verified" value={summary.verified.toLocaleString()} />
          <KpiTile label="Total spent" value={naira(summary.spent)} />
          <KpiTile label="Avg per buyer" value={naira(summary.average)} />
          <KpiTile label="Suspended" value={summary.suspended.toLocaleString()} />
        </KpiGrid>
      )}
      <Card title="Customers" actions={<RefreshButton loading={customers.loading} onClick={customers.reload} />}>
        <div className="space-y-3">
          <SearchField label="Search customers" placeholder="Name, email, username, phone" value={search} onChange={setSearch} />
          {customers.data && customers.error && <Alert tone="error">{customers.error}</Alert>}
          <ListState
            loading={customers.loading}
            error={customers.error}
            hasData={Boolean(customers.data)}
            isEmpty={list.length === 0}
            onRetry={customers.reload}
            loadingLabel="Loading customers…"
            empty={
              q
                ? {
                    icon: UserRound,
                    title: 'No customers match',
                    text: 'Try a different name, email or phone.',
                    action: (
                      <Button variant="secondary" onClick={() => setSearch('')}>
                        Clear search
                      </Button>
                    ),
                  }
                : {
                    icon: UserRound,
                    title: 'No customer accounts yet',
                    text: 'Customers who sign up on the marketplace appear here.',
                  }
            }
          >
            <ResponsiveList
              label="Customers"
              items={list}
              columns={CUSTOMER_COLUMNS}
              getKey={(customer) => customer.id}
              renderCard={(customer) => <CustomerCard customer={customer} />}
              onOpen={(customer) => setOpenId(customer.id)}
            />
          </ListState>
        </div>
      </Card>
      {open && <CustomerSheet key={open.id} customer={open} onClose={() => setOpenId(null)} onUpdated={handleUpdated} />}
    </>
  );
}
