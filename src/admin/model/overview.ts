export interface PeriodTotals {
  orders: number;
  sales: number;
  serviceFees: number;
}

export interface AdminOverview {
  today: PeriodTotals;
  week: PeriodTotals;
  month: PeriodTotals;
  vendors: { live: number; total: number };
  customers: number;
  activeOrders: number;
  pendingApplications: number;
  openTickets: number;
  refundsDue: number;
  pendingPayouts: { count: number; amount: number };
}
