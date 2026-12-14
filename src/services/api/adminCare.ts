import { apiRequest } from './http';
import { adminPath, withQuery } from './adminPaths';
import type { SupportTicket, TicketStatus, TicketUpdate } from '../../admin/model/support';
import type { AdminReview } from '../../admin/model/reviews';
import type { Payout, PayoutSummary } from '../../admin/model/payouts';

export const adminCareApi = {
  tickets(token: string, status: TicketStatus | 'all', signal?: AbortSignal) {
    const path = withQuery('/api/admin/tickets', { status: status === 'all' ? undefined : status });
    return apiRequest<{ tickets: SupportTicket[] }>(path, { token, signal });
  },

  updateTicket(token: string, id: string, update: TicketUpdate) {
    return apiRequest<{ ticket: SupportTicket }>(adminPath('/api/admin/tickets', id), { method: 'PATCH', token, body: update });
  },

  reviews(token: string, signal?: AbortSignal) {
    return apiRequest<{ reviews: AdminReview[] }>('/api/admin/reviews', { token, signal });
  },

  setReviewHidden(token: string, id: string, hidden: boolean) {
    return apiRequest<{ review: AdminReview }>(adminPath('/api/admin/reviews', id), { method: 'PATCH', token, body: { hidden } });
  },

  payouts(token: string, signal?: AbortSignal) {
    return apiRequest<PayoutSummary>('/api/admin/payouts', { token, signal });
  },

  createPayout(token: string, vendorId: string, note?: string) {
    return apiRequest<{ payout: Payout }>('/api/admin/payouts', { method: 'POST', token, body: { vendorId, note } });
  },

  markPayoutPaid(token: string, id: string, reference: string) {
    return apiRequest<{ payout: Payout }>(adminPath('/api/admin/payouts', id), { method: 'PATCH', token, body: { reference } });
  },
};
