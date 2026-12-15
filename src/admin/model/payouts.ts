export interface BankDetails {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface PayoutDue {
  vendorId: string;
  vendorName: string;
  orderCount: number;
  gross: number;
  commission: number;
  net: number;
  bankReady: boolean;
}

export interface Payout {
  id: string;
  vendorId: string;
  vendorName: string;
  orderCount: number;
  gross: number;
  commission: number;
  net: number;
  status: 'PENDING' | 'PAID';
  reference: string;
  note: string;
  createdBy: string;
  paidAt: string;
  createdAt: string;
  bank: BankDetails;
}

export interface PayoutSummary {
  commissionPercent: number;
  due: PayoutDue[];
  payouts: Payout[];
}
