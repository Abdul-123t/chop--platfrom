import { apiRequest } from '../../services/api/http';
import type { PublicConfig } from '../types';
import type {
  ApplicationStatusDto,
  MarketplaceVendorDto,
  OrderDto,
  OrderRequest,
  ReviewDto,
  TicketDto,
  TicketRequest,
} from './types';

const id = (value: string) => encodeURIComponent(value);

export const marketplaceApi = {
  config(signal?: AbortSignal) {
    return apiRequest<{ config: PublicConfig }>('/api/config', { signal });
  },

  vendors(signal?: AbortSignal) {
    return apiRequest<{ vendors: MarketplaceVendorDto[] }>('/api/marketplace', { signal });
  },

  vendorReviews(slug: string, signal?: AbortSignal) {
    return apiRequest<{ reviews: ReviewDto[] }>(`/api/vendors/${id(slug)}/reviews`, { signal });
  },

  placeOrder(slug: string, order: OrderRequest, token?: string) {
    return apiRequest<{ order: OrderDto | null }>(`/api/vendors/${id(slug)}/orders`, { method: 'POST', body: order, token });
  },

  order(orderId: string, signal?: AbortSignal) {
    return apiRequest<{ order: OrderDto }>(`/api/orders/${id(orderId)}`, { signal });
  },

  cancelOrder(orderId: string, reason: string) {
    return apiRequest<{ order: OrderDto }>(`/api/orders/${id(orderId)}/cancel`, { method: 'POST', body: { reason } });
  },

  startPayment(orderId: string) {
    return apiRequest<{ checkoutUrl: string }>(`/api/orders/${id(orderId)}/pay`, { method: 'POST', body: {} });
  },

  verifyPayment(orderId: string, transactionId?: string) {
    return apiRequest<{ order: OrderDto }>(`/api/orders/${id(orderId)}/payment/verify`, {
      method: 'POST',
      body: transactionId ? { transactionId } : {},
    });
  },

  createTicket(ticket: TicketRequest, token?: string) {
    return apiRequest<{ ticket: TicketDto }>('/api/support/tickets', { method: 'POST', body: ticket, token });
  },

  joinWaitlist(payload: Record<string, unknown>) {
    return apiRequest<{ id: string; duplicate: boolean }>('/api/waitlist', { method: 'POST', body: payload });
  },

  applicationStatus(phone: string) {
    return apiRequest<{ application: ApplicationStatusDto | null }>('/api/vendor-applications/status', {
      method: 'POST',
      body: { phone },
    });
  },
};
