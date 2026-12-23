import React, { useEffect, useState } from 'react';
import { AlertCircle, WifiOff, X } from 'lucide-react';
import { ChopLogo } from '../../../components/ui/ChopLogo';
import { isNetworkOffline } from '../../lib/authRules';
import { useStore } from '../../lib/store';
import { IdentityStep } from './IdentityStep';
import { PreferencesStep } from './PreferencesStep';
import { VerifyEmailStep } from './VerifyEmailStep';
import { type EmailMode, WelcomeStep } from './WelcomeStep';

const TITLES = {
  signin: 'Welcome to CHOP',
  signup: 'Join CHOP in seconds',
  forgot: 'Reset your password',
};

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, authModalTab, authModalStep, setAuthModalStep, oauthError, closeAuthModal, currentUser } = useStore();
  const [mode, setMode] = useState<EmailMode>(authModalTab);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(isNetworkOffline);
  const onboarding = authModalStep === 'onboarding-identity' || authModalStep === 'onboarding-prefs';

  useEffect(() => setMode(authModalTab), [authModalTab, isAuthModalOpen]);
  useEffect(() => setError(oauthError ?? ''), [oauthError]);
  useEffect(() => setError(''), [authModalStep]);

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!isAuthModalOpen || onboarding) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthModalOpen, onboarding, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const finishOnboarding = () => {
    if (currentUser?.email && !currentUser.emailVerified) setAuthModalStep('verify-email');
    else closeAuthModal();
  };

  const title =
    authModalStep === 'welcome'
      ? TITLES[mode]
      : authModalStep === 'verify-email'
        ? 'Check your email'
        : authModalStep === 'onboarding-identity'
          ? 'What should we call you?'
          : 'What do you enjoy eating?';
  const subtitle =
    authModalStep === 'welcome'
      ? mode === 'forgot'
        ? 'Enter your email or phone and we will send a secure reset link.'
        : 'Good food in Ijebu Ode and Ijagun, closer to you.'
      : authModalStep === 'verify-email'
        ? 'Confirm your email address to secure your CHOP profile.'
        : authModalStep === 'onboarding-identity'
          ? 'Pick how kitchens and CHOP greet you. Your email stays private.'
          : 'Optional. Pick categories you love so discovery feels personal.';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="CHOP sign in"
      onClick={(event) => event.target === event.currentTarget && !onboarding && closeAuthModal()}
    >
      <div className="bg-[var(--chop-bg)] rounded-t-3xl sm:rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-[var(--chop-card)] px-5 pt-4 pb-3.5 border-b border-[var(--chop-border)] flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <ChopLogo size="md" decorative className="mt-0.5" />
            <div>
              <span className="font-display text-base font-black text-[var(--chop-text)] leading-none">
                CHOP<span className="text-[#C45B3A]">.</span>
              </span>
              <h2 className="font-display text-lg font-black text-[var(--chop-text)] leading-tight mt-1">{title}</h2>
              <p className="text-xs text-[var(--chop-muted)] mt-0.5">{subtitle}</p>
            </div>
          </div>
          {!onboarding && (
            <button type="button" onClick={closeAuthModal} className="p-2 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)] shrink-0" aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {offline && (
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>You are offline. Reconnect to sign in or finish setting up your account.</span>
            </div>
          )}
          {error && (
            <div role="alert" className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1">{error}</span>
            </div>
          )}
          {authModalStep === 'welcome' && <WelcomeStep mode={mode} onMode={setMode} onError={setError} />}
          {authModalStep === 'onboarding-identity' && <IdentityStep onDone={() => setAuthModalStep('onboarding-prefs')} onError={setError} />}
          {authModalStep === 'onboarding-prefs' && <PreferencesStep onDone={finishOnboarding} onError={setError} />}
          {authModalStep === 'verify-email' && <VerifyEmailStep onError={setError} />}
        </div>
      </div>
    </div>
  );
};
