export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface SupportTicket {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  category: string;
  message: string;
  status: TicketStatus;
  resolution: string;
  orderId: string;
  orderCode: string;
  vendorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketUpdate {
  status?: TicketStatus;
  resolution?: string;
}
