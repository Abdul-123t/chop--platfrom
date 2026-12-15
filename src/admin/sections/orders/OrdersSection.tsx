import { useCallback, useState } from 'react';
import { Receipt } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useLocation } from '../../../router/navigation';
import { adminOpsApi } from '../../../services/api/adminOps';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { AdminOrder, OrderFilters } from '../../model/orders';
import { KpiGrid, KpiTile } from '../../shared/KpiTile';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { SectionNote } from '../../shared/SectionNote';
import { naira } from '../../utils/money';
import { plural } from '../../utils/format';
import { OrderDetailSheet } from './OrderDetailSheet';
import { OrderFiltersBar } from './OrderFiltersBar';
import { ORDER_COLUMNS, OrderCard } from './orderColumns';
import { parseStatusFilter } from './orderMeta';
import { orderStats } from './orderStats';
import { useVendorOptions } from './useVendorOptions';

const EMPTY: OrderFilters = { status: 'all', q: '', vendorId: '' };

export function OrdersSection() {
  const { query } = useLocation();
  const [filters, setFilters] = useState<OrderFilters>(() => ({
    status: parseStatusFilter(query.get('status')),
    q: query.get('q') ?? '',
    vendorId: query.get('vendorId') ?? '',
  }));
  const [openId, setOpenId] = useState<string | null>(null);
  const q = useDebouncedValue(filters.q.trim());
  const { status, vendorId } = filters;
  const vendors = useVendorOptions();

  const loader = useCallback(
    (token: string, signal: AbortSignal) =>
      adminOpsApi.orders(token, { status, q, vendorId }, signal).then((result) => result.orders),
    [status, q, vendorId]
  );
  const orders = useAdminQuery(loader, 'orders');
  const list = orders.data ?? [];
  const stats = orderStats(list);
  const filtered = status !== 'all' || q !== '' || vendorId !== '';
  const open = list.find((order) => order.id === openId) ?? null;

  const handleUpdated = (updated: AdminOrder) => {
    orders.setData((current) => current?.map((order) => (order.id === updated.id ? updated : order)) ?? current);
  };

  return (
    <>
      {orders.data && (
        <KpiGrid>
          <KpiTile label="Orders" value={stats.count.toLocaleString()} hint="In this view" />
          <KpiTile label="Open" value={stats.open.toLocaleString()} accent={stats.open > 0} />
          <KpiTile label="Sales" value={naira(stats.completedSales)} hint="Completed orders" />
          <KpiTile label="Avg order" value={naira(stats.averageCompleted)} hint="Completed orders" />
          <KpiTile label="Service fees" value={naira(stats.serviceFees)} hint="From completed" />
        </KpiGrid>
      )}
      <Card title="Orders" actions={<RefreshButton loading={orders.loading} onClick={orders.reload} />}>
        <div className="space-y-3">
          <OrderFiltersBar filters={filters} onChange={setFilters} vendors={vendors} />
          {orders.data && orders.error && <Alert tone="error">{orders.error}</Alert>}
          <ListState
            loading={orders.loading}
            error={orders.error}
            hasData={Boolean(orders.data)}
            isEmpty={list.length === 0}
            onRetry={orders.reload}
            loadingLabel="Loading orders…"
            empty={{
              icon: Receipt,
              title: filtered ? 'No orders match' : 'No orders yet',
              text: filtered
                ? 'Try another status, vendor or search.'
                : 'Orders placed on the marketplace appear here instantly.',
              action: filtered ? (
                <Button variant="secondary" onClick={() => setFilters(EMPTY)}>
                  Clear filters
                </Button>
              ) : undefined,
            }}
          >
            <SectionNote>Showing {plural(list.length, 'order')}, newest first (up to 300).</SectionNote>
            <ResponsiveList
              label="Orders"
              items={list}
              columns={ORDER_COLUMNS}
              getKey={(order) => order.id}
              renderCard={(order) => <OrderCard order={order} />}
              onOpen={(order) => setOpenId(order.id)}
            />
          </ListState>
        </div>
      </Card>
      {open && <OrderDetailSheet key={open.id} order={open} onClose={() => setOpenId(null)} onUpdated={handleUpdated} />}
    </>
  );
}
