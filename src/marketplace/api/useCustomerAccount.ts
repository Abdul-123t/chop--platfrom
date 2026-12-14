import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError } from '../../services/api/http';
import { foodTypesForPreferences } from '../lib/foodTypes';
import type { CustomerUser, LocationArea, MainCategorySlug } from '../types';
import { toCustomerUser } from './accountMappers';
import { customerApi } from './customerApi';
import { clearLegacyAccountData, readCustomerSession, writeCustomerSession } from './customerSession';
import type { CustomerSessionDto, ProfileUpdateDto } from './types';

export interface ProfileUpdate {
  fullName?: string;
  displayName?: string;
  username?: string;
  email?: string;
  phone?: string;
  preferredLocation?: LocationArea;
  foodPreferences?: MainCategorySlug[];
  onboardingCompleted?: boolean;
}

function toProfileDto(update: ProfileUpdate): ProfileUpdateDto {
  return {
    ...(update.fullName !== undefined ? { fullName: update.fullName } : {}),
    ...(update.displayName !== undefined ? { displayName: update.displayName } : {}),
    ...(update.username !== undefined ? { username: update.username } : {}),
    ...(update.email !== undefined ? { email: update.email } : {}),
    ...(update.phone !== undefined ? { phone: update.phone } : {}),
    ...(update.preferredLocation ? { preferredArea: update.preferredLocation } : {}),
    ...(update.foodPreferences ? { foodPreferences: foodTypesForPreferences(update.foodPreferences) } : {}),
    ...(update.onboardingCompleted !== undefined ? { onboardingDone: update.onboardingCompleted } : {}),
  };
}

export function useCustomerAccount() {
  const [session, setSession] = useState<CustomerSessionDto | null>(readCustomerSession);
  const [restoring, setRestoring] = useState(() => Boolean(readCustomerSession()));
  const token = session?.token ?? null;

  const start = useCallback((next: CustomerSessionDto | null) => {
    writeCustomerSession(next);
    setSession(next);
  }, []);

  useEffect(() => {
    clearLegacyAccountData();
    const stored = readCustomerSession();
    if (!stored) return;
    customerApi
      .me(stored.token)
      .then((result) => start({ ...stored, customer: result.customer }))
      .catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 401) start(null);
      })
      .finally(() => setRestoring(false));
  }, [start]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<CustomerUser> => {
      const next = await customerApi.login(identifier, password);
      start(next);
      return toCustomerUser(next.customer);
    },
    [start]
  );

  const register = useCallback(
    async (input: { identifier: string; password: string; preferredLocation: LocationArea }): Promise<CustomerUser> => {
      const isEmail = input.identifier.includes('@');
      const next = await customerApi.register({
        ...(isEmail ? { email: input.identifier } : { phone: input.identifier }),
        password: input.password,
        preferredArea: input.preferredLocation,
      });
      start(next);
      return toCustomerUser(next.customer);
    },
    [start]
  );

  const adopt = useCallback(
    async (nextToken: string, expiresAt: number): Promise<CustomerUser> => {
      const result = await customerApi.me(nextToken);
      start({ token: nextToken, expiresAt, customer: result.customer });
      return toCustomerUser(result.customer);
    },
    [start]
  );

  const logout = useCallback(() => start(null), [start]);

  const updateProfile = useCallback(
    async (update: ProfileUpdate): Promise<CustomerUser> => {
      if (!session) throw new Error('Please sign in first.');
      const result = await customerApi.updateProfile(session.token, toProfileDto(update));
      start({ ...session, customer: result.customer });
      return toCustomerUser(result.customer);
    },
    [session, start]
  );

  const changePassword = useCallback(
    async (newPassword: string, currentPassword?: string) => {
      if (!token) throw new Error('Sign in again to change your password.');
      start(await customerApi.changePassword(token, newPassword, currentPassword));
    },
    [token, start]
  );

  const resendVerification = useCallback(async () => {
    if (!token) throw new Error('Sign in to verify your email.');
    return customerApi.sendVerification(token);
  }, [token]);

  const refresh = useCallback(async () => {
    if (!session) return;
    const result = await customerApi.me(session.token);
    start({ ...session, customer: result.customer });
  }, [session, start]);

  const user = useMemo(() => (session ? toCustomerUser(session.customer) : null), [session]);

  return {
    token,
    user,
    restoring,
    login,
    register,
    adopt,
    logout,
    updateProfile,
    changePassword,
    resendVerification,
    refresh,
  };
}
