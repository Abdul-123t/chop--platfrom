import { preferencesForFoodTypes } from '../lib/foodTypes';
import type { ComplaintCategory, CustomerAddress, CustomerUser, Review, SupportTicket } from '../types';
import { toArea } from './mappers';
import type { CustomerAddressDto, CustomerDto, ReviewDto, TicketDto } from './types';

export function toCustomerUser(dto: CustomerDto): CustomerUser {
  return {
    id: dto.id,
    fullName: dto.fullName,
    displayName: dto.displayName || dto.fullName,
    username: dto.username || undefined,
    email: dto.email,
    emailVerified: dto.emailVerified,
    phone: dto.phone,
    preferredLocation: toArea(dto.preferredArea),
    foodPreferences: preferencesForFoodTypes(dto.foodPreferences ?? []),
    hasPassword: dto.hasPassword,
    googleLinked: dto.googleLinked,
    onboardingCompleted: dto.onboardingDone,
    createdAt: dto.createdAt,
  };
}

export function toAddress(dto: CustomerAddressDto): CustomerAddress {
  return {
    id: dto.id,
    label: dto.label,
    locationArea: toArea(dto.area),
    street: dto.street,
    hostelOrBuilding: dto.building || undefined,
    landmark: dto.landmark,
    directions: dto.directions || undefined,
    isDefault: dto.isDefault,
  };
}

export function fromAddress(address: Omit<CustomerAddress, 'id'>): Omit<CustomerAddressDto, 'id'> {
  return {
    label: address.label,
    area: address.locationArea,
    street: address.street,
    building: address.hostelOrBuilding ?? '',
    landmark: address.landmark,
    directions: address.directions ?? '',
    isDefault: address.isDefault,
  };
}

export function toReview(dto: ReviewDto): Review {
  return {
    id: dto.id,
    orderId: dto.orderId,
    orderCode: dto.orderCode,
    vendorSlug: dto.vendorSlug,
    vendorName: dto.vendorName,
    authorName: dto.authorName,
    rating: dto.rating,
    comment: dto.comment,
    vendorReply: dto.vendorReply,
    createdAt: dto.createdAt,
  };
}

export function toTicket(dto: TicketDto): SupportTicket {
  return {
    id: dto.id,
    code: dto.code,
    category: dto.category as ComplaintCategory,
    message: dto.message,
    status: dto.status,
    resolution: dto.resolution,
    orderCode: dto.orderCode,
    vendorName: dto.vendorName,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

export function deliveryAddressText(details: {
  street: string;
  hostelOrBuilding?: string;
  landmark: string;
  directions?: string;
}): string {
  return [details.hostelOrBuilding, details.street, details.landmark && `near ${details.landmark}`, details.directions]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(', ')
    .slice(0, 200);
}
