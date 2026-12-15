export interface AdminReview {
  id: string;
  orderId: string;
  orderCode: string;
  vendorSlug: string;
  vendorName: string;
  authorName: string;
  rating: number;
  comment: string;
  vendorReply: string;
  hidden: boolean;
  createdAt: string;
}
