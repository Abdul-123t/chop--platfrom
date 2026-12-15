import { apiRequest } from './http';
import type { VendorPayouts, VendorReview, VendorReviews } from '../../vendor/insightTypes';

export const vendorInsightsApi = {
  reviews(token: string, signal?: AbortSignal) {
    return apiRequest<VendorReviews>('/api/vendor/reviews', { token, signal });
  },

  reply(token: string, reviewId: string, reply: string) {
    return apiRequest<{ review: VendorReview }>(`/api/vendor/reviews/${encodeURIComponent(reviewId)}/reply`, {
      method: 'POST',
      token,
      body: { reply },
    });
  },

  payouts(token: string, signal?: AbortSignal) {
    return apiRequest<VendorPayouts>('/api/vendor/payouts', { token, signal });
  },
};
