import { apiRequest } from './http';
import { adminPath, withQuery } from './adminPaths';
import type { AdminOverview } from '../../admin/model/overview';
import type { AdminOrder, OrderAction, OrderFilters } from '../../admin/model/orders';
import type { AdminVendor, AdminVendorDetail } from '../../admin/model/vendors';
import type { AdminCustomer } from '../../admin/model/customers';

export const adminOpsApi = {
  overview(token: string, signal?: AbortSignal) {
    return apiRequest<{ overview: AdminOverview }>('/api/admin/overview', { token, signal });
  },

  vendors(token: string, q: string, signal?: AbortSignal) {
    return apiRequest<{ vendors: AdminVendor[] }>(withQuery('/api/admin/vendors', { q }), { token, signal });
  },

  vendor(token: string, id: string, signal?: AbortSignal) {
    return apiRequest<AdminVendorDetail>(adminPath('/api/admin/vendors', id), { token, signal });
  },

  setVendorSuspended(token: string, id: string, suspended: boolean) {
    return apiRequest<unknown>(adminPath('/api/admin/vendors', id), { method: 'PATCH', token, body: { suspended } });
  },

  orders(token: string, filters: OrderFilters, signal?: AbortSignal) {
    const status = filters.status === 'all' ? undefined : filters.status;
    const path = withQuery('/api/admin/orders', { status, q: filters.q, vendorId: filters.vendorId });
    return apiRequest<{ orders: AdminOrder[] }>(path, { token, signal });
  },

  actOnOrder(token: string, id: string, action: OrderAction) {
    return apiRequest<{ order: AdminOrder }>(adminPath('/api/admin/orders', id), { method: 'PATCH', token, body: action });
  },

  customers(token: string, q: string, signal?: AbortSignal) {
    return apiRequest<{ customers: AdminCustomer[] }>(withQuery('/api/admin/customers', { q }), { token, signal });
  },

  setCustomerSuspended(token: string, id: string, suspended: boolean) {
    return apiRequest<{ customer: AdminCustomer }>(adminPath('/api/admin/customers', id), {
      method: 'PATCH',
      token,
      body: { suspended },
    });
  },
};
