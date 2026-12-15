import { useCallback, useState } from 'react';

export type AuthModalStep = 'welcome' | 'verify-email' | 'onboarding-identity' | 'onboarding-prefs';

export function useAuthModal() {
  const [isAuthModalOpen, setOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'signup'>('signin');
  const [authModalStep, setAuthModalStep] = useState<AuthModalStep>('welcome');
  const [authPrefillEmail, setPrefill] = useState('');
  const [oauthError, setOAuthError] = useState<string | null>(null);

  const open = useCallback((tab: 'signin' | 'signup', prefill?: unknown) => {
    setAuthModalTab(tab);
    setAuthModalStep('welcome');
    setOAuthError(null);
    if (typeof prefill === 'string' && prefill.trim()) setPrefill(prefill.trim());
    setOpen(true);
  }, []);

  const openSignIn = useCallback((prefill?: unknown) => open('signin', prefill), [open]);
  const openSignUp = useCallback((prefill?: unknown) => open('signup', prefill), [open]);

  const closeAuthModal = useCallback(() => {
    setOpen(false);
    setOAuthError(null);
  }, []);

  const showStep = useCallback((step: AuthModalStep) => {
    setAuthModalStep(step);
    setOpen(true);
  }, []);

  const showError = useCallback((message: string) => {
    setOAuthError(message);
    setAuthModalStep('welcome');
    setOpen(true);
  }, []);

  return {
    isAuthModalOpen,
    authModalTab,
    setAuthModalTab,
    authModalStep,
    setAuthModalStep,
    authPrefillEmail,
    oauthError,
    clearOAuthError: () => setOAuthError(null),
    openSignIn,
    openSignUp,
    closeAuthModal,
    showStep,
    showError,
  };
}
