export interface VendorReview {
  id: string;
  orderId: string;
  orderCode: string;
  authorName: string;
  rating: number;
  comment: string;
  vendorReply: string;
  hidden: boolean;
  createdAt: string;
}

export interface VendorReviews {
  reviews: VendorReview[];
  ratingAverage: number;
  ratingCount: number;
}

export type PayoutStatus = 'PENDING' | 'PAID';

export interface VendorPayout {
  id: string;
  orderCount: number;
  gross: number;
  commission: number;
  net: number;
  status: PayoutStatus;
  reference: string;
  note: string;
  paidAt: string;
  createdAt: string;
}

export interface UpcomingPayout {
  orderCount: number;
  gross: number;
  commission: number;
  net: number;
}

export interface VendorPayouts {
  commissionPercent: number;
  upcoming: UpcomingPayout;
  payouts: VendorPayout[];
}
