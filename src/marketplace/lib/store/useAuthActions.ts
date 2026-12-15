import { useCallback, useState } from 'react';
import { customerApi } from '../../api/customerApi';
import type { ProfileUpdate } from '../../api/useCustomerAccount';
import { useCustomerAccount } from '../../api/useCustomerAccount';
import type { CustomerUser, LocationArea } from '../../types';
import { startGoogleSignIn } from '../oauth';
import { messageOf } from './messages';
import type { Result } from './types';
import type { useAuthModal } from './useAuthModal';

type Account = ReturnType<typeof useCustomerAccount>;
type AuthModal = ReturnType<typeof useAuthModal>;

interface Options {
  account: Account;
  modal: AuthModal;
  selectedLocation: LocationArea;
  setSelectedLocation: (area: LocationArea) => void;
  googleEnabled: boolean;
  isCartOpen: boolean;
}

export function useAuthActions({ account, modal, selectedLocation, setSelectedLocation, googleEnabled, isCartOpen }: Options) {
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);

  const afterSignIn = useCallback(
    (user: CustomerUser) => {
      setSelectedLocation(user.preferredLocation);
      if (!user.onboardingCompleted) modal.showStep('onboarding-identity');
      else modal.closeAuthModal();
    },
    [modal, setSelectedLocation]
  );

  const loginCustomer = useCallback(
    async (identifier: string, password: string) => {
      const user = await account.login(identifier.trim(), password);
      afterSignIn(user);
      return user;
    },
    [account, afterSignIn]
  );

  const registerCustomer = useCallback(
    async (data: { identifier: string; password: string; preferredLocation?: LocationArea }) => {
      const user = await account.register({
        identifier: data.identifier.trim(),
        password: data.password,
        preferredLocation: data.preferredLocation ?? selectedLocation,
      });
      setPendingVerificationEmail(user.email && !user.emailVerified ? user.email : null);
      modal.showStep('onboarding-identity');
      return user;
    },
    [account, modal, selectedLocation]
  );

  const completeOAuth = useCallback(
    async (token: string, expiresAt: number) => {
      const user = await account.adopt(token, expiresAt);
      setSelectedLocation(user.preferredLocation);
      if (!user.onboardingCompleted) modal.showStep('onboarding-identity');
      return user;
    },
    [account, modal, setSelectedLocation]
  );

  const signInWithGoogle = useCallback(async () => {
    if (!googleEnabled) return { error: 'Google sign-in is not available right now. Use email or phone instead.' };
    startGoogleSignIn(`${window.location.pathname}${window.location.search}`, { openCart: isCartOpen });
    return {};
  }, [googleEnabled, isCartOpen]);

  const updateCustomerProfile = useCallback(
    async (updates: ProfileUpdate) => {
      try {
        const user = await account.updateProfile(updates);
        if (updates.preferredLocation) setSelectedLocation(updates.preferredLocation);
        return { user };
      } catch (error) {
        return { user: null, error: messageOf(error, 'Could not save your profile.') };
      }
    },
    [account, setSelectedLocation]
  );

  const run = useCallback(async (task: () => Promise<unknown>, fallback: string): Promise<Result> => {
    try {
      await task();
      return { success: true };
    } catch (error) {
      return { success: false, error: messageOf(error, fallback) };
    }
  }, []);

  const updateCustomerEmail = useCallback(
    (email: string) => run(() => account.updateProfile({ email: email.trim().toLowerCase() }), 'Could not update your email.'),
    [account, run]
  );

  const changeCustomerPassword = useCallback(
    (newPassword: string, currentPassword?: string) =>
      run(() => account.changePassword(newPassword, currentPassword), 'Could not update your password.'),
    [account, run]
  );

  const recoverCustomerPassword = useCallback(
    (identifier: string) => run(() => customerApi.forgot(identifier.trim()), 'Could not send the reset link.'),
    [run]
  );

  const resendCustomerVerification = useCallback(
    () => run(() => account.resendVerification(), 'Could not send the verification email.'),
    [account, run]
  );

  return {
    pendingVerificationEmail,
    loginCustomer,
    registerCustomer,
    completeOAuth,
    signInWithGoogle,
    updateCustomerProfile,
    updateCustomerEmail,
    changeCustomerPassword,
    recoverCustomerPassword,
    resendCustomerVerification,
  };
}
