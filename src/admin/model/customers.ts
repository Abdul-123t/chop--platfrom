export interface AdminCustomer {
  id: string;
  fullName: string;
  displayName: string;
  username: string;
  email: string;
  emailVerified: boolean;
  phone: string;
  preferredArea: string;
  suspended: boolean;
  orderCount: number;
  totalSpent: number;
  lastLoginAt: string;
  createdAt: string;
}
