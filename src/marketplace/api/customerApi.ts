import { apiRequest } from '../../services/api/http';
import type {
  CustomerAddressDto,
  CustomerDto,
  CustomerSessionDto,
  FavoritesDto,
  OrderDto,
  ProfileUpdateDto,
  ReviewDto,
  TicketDto,
} from './types';

const id = (value: string) => encodeURIComponent(value);

export const customerApi = {
  register(input: { email?: string; phone?: string; password: string; fullName?: string; preferredArea: string }) {
    return apiRequest<CustomerSessionDto>('/api/customer/register', { method: 'POST', body: input });
  },

  login(identifier: string, password: string) {
    return apiRequest<CustomerSessionDto>('/api/customer/session', { method: 'POST', body: { identifier, password } });
  },

  me(token: string) {
    return apiRequest<{ customer: CustomerDto }>('/api/customer/session', { token });
  },

  usernameAvailable(username: string, token?: string) {
    return apiRequest<{ available: boolean; reason: string }>(`/api/customer/username?u=${id(username)}`, { token });
  },

  updateProfile(token: string, update: ProfileUpdateDto) {
    return apiRequest<{ customer: CustomerDto }>('/api/customer/profile', { method: 'PATCH', token, body: update });
  },

  changePassword(token: string, newPassword: string, currentPassword?: string) {
    return apiRequest<CustomerSessionDto>('/api/customer/password', {
      method: 'POST',
      token,
      body: currentPassword ? { currentPassword, newPassword } : { newPassword },
    });
  },

  forgot(identifier: string) {
    return apiRequest<{ sent: boolean }>('/api/customer/forgot', { method: 'POST', body: { identifier } });
  },

  reset(token: string, password: string) {
    return apiRequest<CustomerSessionDto>('/api/customer/reset', { method: 'POST', body: { token, password } });
  },

  sendVerification(token: string) {
    return apiRequest<{ sent: boolean; alreadyVerified: boolean }>('/api/customer/verify-email/send', {
      method: 'POST',
      token,
      body: {},
    });
  },

  confirmEmail(verificationToken: string) {
    return apiRequest<{ customer: CustomerDto; claimedOrders: number }>('/api/customer/verify-email', {
      method: 'POST',
      body: { token: verificationToken },
    });
  },

  orders(token: string, signal?: AbortSignal) {
    return apiRequest<{ orders: OrderDto[] }>('/api/customer/orders', { token, signal });
  },

  addresses(token: string) {
    return apiRequest<{ addresses: CustomerAddressDto[] }>('/api/customer/addresses', { token });
  },

  addAddress(token: string, address: Omit<CustomerAddressDto, 'id'>) {
    return apiRequest<{ address: CustomerAddressDto }>('/api/customer/addresses', { method: 'POST', token, body: address });
  },

  updateAddress(token: string, addressId: string, update: Partial<Omit<CustomerAddressDto, 'id'>>) {
    return apiRequest<{ address: CustomerAddressDto }>(`/api/customer/addresses/${id(addressId)}`, {
      method: 'PATCH',
      token,
      body: update,
    });
  },

  deleteAddress(token: string, addressId: string) {
    return apiRequest<{ deleted: boolean }>(`/api/customer/addresses/${id(addressId)}`, { method: 'DELETE', token });
  },

  favorites(token: string) {
    return apiRequest<FavoritesDto>('/api/customer/favorites', { token });
  },

  setFavoriteVendor(token: string, slug: string, on: boolean) {
    return apiRequest<FavoritesDto>(`/api/customer/favorites/vendors/${id(slug)}`, { method: on ? 'PUT' : 'DELETE', token });
  },

  setFavoriteItem(token: string, itemId: string, on: boolean) {
    return apiRequest<FavoritesDto>(`/api/customer/favorites/items/${id(itemId)}`, { method: on ? 'PUT' : 'DELETE', token });
  },

  reviews(token: string) {
    return apiRequest<{ reviews: ReviewDto[] }>('/api/customer/reviews', { token });
  },

  review(token: string, orderId: string, rating: number, comment: string) {
    return apiRequest<{ review: ReviewDto }>(`/api/orders/${id(orderId)}/review`, {
      method: 'POST',
      token,
      body: comment ? { rating, comment } : { rating },
    });
  },

  tickets(token: string) {
    return apiRequest<{ tickets: TicketDto[] }>('/api/customer/tickets', { token });
  },
};
