import { useCallback, useState } from 'react';
import { toTicket } from '../../api/accountMappers';
import { marketplaceApi } from '../../api/client';
import { toWaitlistApplication } from '../../api/vendorApplication';
import { toCustomerWaitlist } from '../../api/waitlistPayload';
import type { VendorApplication, WaitlistEntry } from '../../types';
import type { ComplaintInput } from './types';

type ApplicationInput = Omit<VendorApplication, 'id' | 'referenceNumber' | 'status' | 'createdAt' | 'updatedAt'>;

export function useEngagement(token: string | null) {
  const [vendorApplications, setVendorApplications] = useState<VendorApplication[]>([]);

  const addWaitlistEntry = useCallback(async (entry: WaitlistEntry) => {
    await marketplaceApi.joinWaitlist(toCustomerWaitlist(entry));
    return entry;
  }, []);

  const submitVendorApplication = useCallback(async (app: ApplicationInput) => {
    const result = await marketplaceApi.joinWaitlist(toWaitlistApplication(app));
    if (result.duplicate) throw new Error('This WhatsApp number has already applied. Check your application status below.');
    const now = new Date().toISOString();
    const saved: VendorApplication = { ...app, id: result.id, referenceNumber: result.id, status: 'pending', createdAt: now, updatedAt: now };
    setVendorApplications((current) => [saved, ...current]);
    return saved;
  }, []);

  const checkApplicationStatus = useCallback(async (phone: string) => (await marketplaceApi.applicationStatus(phone)).application, []);

  const submitComplaint = useCallback(
    async (input: ComplaintInput) => {
      const result = await marketplaceApi.createTicket(
        {
          name: input.name.trim(),
          phone: input.phone.trim(),
          ...(input.email?.trim() ? { email: input.email.trim() } : {}),
          category: input.category,
          message: input.message.trim(),
          ...(input.orderId ? { orderId: input.orderId } : {}),
        },
        token ?? undefined
      );
      return toTicket(result.ticket);
    },
    [token]
  );

  return { vendorApplications, addWaitlistEntry, submitVendorApplication, checkApplicationStatus, submitComplaint };
}
