export interface AdminVendorBase {
  id: string;
  slug: string;
  businessName: string;
  ownerName: string;
  phone: string;
  email: string;
  category: string;
  area: string;
  address: string;
  vendorType: string;
  deliveryAreas: string[];
  offersDelivery: boolean;
  offersPickup: boolean;
  deliveryFee: number;
  minimumOrder: number;
  acceptingOrders: boolean;
  published: boolean;
  suspended: boolean;
  activated: boolean;
  isOpen: boolean;
  publicUrl: string;
  ratingAverage: number;
  ratingCount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface AdminVendor extends AdminVendorBase {
  lastLoginAt: string;
  createdAt: string;
  orderCount: number;
  itemCount: number;
  entryId: string;
}

export interface AdminVendorDetail {
  vendor: AdminVendorBase;
  ordersByStatus: Record<string, number>;
  completedSales: number;
}
