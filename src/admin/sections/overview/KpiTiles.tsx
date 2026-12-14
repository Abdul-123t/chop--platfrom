import { KpiGrid, KpiTile } from '../../shared/KpiTile';
import type { AdminOverview } from '../../model/overview';
import { naira } from '../../utils/money';
import { plural } from '../../utils/format';

export function KpiTiles({ overview }: { overview: AdminOverview }) {
  const { today, week, month } = overview;
  const average = month.orders > 0 ? month.sales / month.orders : 0;

  return (
    <KpiGrid>
      <KpiTile label="Sales today" value={naira(today.sales)} hint={plural(today.orders, 'order')} accent />
      <KpiTile label="Sales 7 days" value={naira(week.sales)} hint={plural(week.orders, 'order')} />
      <KpiTile label="Sales 30 days" value={naira(month.sales)} hint={plural(month.orders, 'order')} />
      <KpiTile label="Avg order 30d" value={naira(average)} hint="Excludes cancelled" />
      <KpiTile label="Fees 30 days" value={naira(month.serviceFees)} hint={`${naira(week.serviceFees)} this week`} />
      <KpiTile label="Fees today" value={naira(today.serviceFees)} hint="Service fees" />
      <KpiTile
        label="Live vendors"
        value={`${overview.vendors.live.toLocaleString()} / ${overview.vendors.total.toLocaleString()}`}
        hint="Live / total"
      />
      <KpiTile label="Customers" value={overview.customers.toLocaleString()} />
      <KpiTile label="Active orders" value={overview.activeOrders.toLocaleString()} accent={overview.activeOrders > 0} />
      <KpiTile label="Applications" value={overview.pendingApplications.toLocaleString()} hint="Pending review" />
      <KpiTile label="Open tickets" value={overview.openTickets.toLocaleString()} accent={overview.openTickets > 0} />
      <KpiTile
        label="Payouts due"
        value={naira(overview.pendingPayouts.amount)}
        hint={plural(overview.pendingPayouts.count, 'payout')}
      />
    </KpiGrid>
  );
}
