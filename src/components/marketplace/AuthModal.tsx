import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Eye,
  EyeOff,
  ArrowRight,
  Store,
  Check,
  AlertCircle,
  WifiOff,
  MailCheck,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { FOOD_CATEGORIES } from '../../lib/constants';
import { MainCategorySlug } from '../../types';
import {
  authService,
  isNetworkOffline,
  normalizeUsername,
  validatePasswordStrength,
  validateUsernameFormat,
} from '../../lib/supabase';

const GoogleMark: React.FC = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalTab,
    authModalStep,
    setAuthModalStep,
    authPrefillEmail,
    pendingVerificationEmail,
    oauthError,
    clearOAuthError,
    closeAuthModal,
    currentUser,
    signInWithGoogle,
    loginCustomer,
    registerCustomer,
    updateCustomerProfile,
    recoverCustomerPassword,
    changeCustomerPassword,
    resendCustomerVerification,
    selectedLocation,
    setActiveView,
  } = useStore();

  const [emailMode, setEmailMode] = useState<'signin' | 'signup' | 'forgot'>(authModalTab);
  const [email, setEmail] = useState(authPrefillEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot & Recovery state
  const [forgotSent, setForgotSent] = useState(false);
  const [newRecoveryPassword, setNewRecoveryPassword] = useState('');
  const [recoveryDone, setRecoveryDone] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Identity onboarding step ("What should we call you?")
  const [displayName, setDisplayName] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [usernameCheckState, setUsernameCheckState] = useState<{
    checking: boolean;
    available: boolean | null;
    error?: string;
    suggestions: string[];
  }>({ checking: false, available: null, suggestions: [] });

  // Food preferences step ("What do you enjoy eating?")
  const [selectedPrefs, setSelectedPrefs] = useState<MainCategorySlug[]>([]);

  // Request & network safety state
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState<boolean>(isNetworkOffline);
  const submitLockRef = useRef(false);

  useEffect(() => {
    setEmailMode(authModalTab);
  }, [authModalTab]);

  useEffect(() => {
    if (authPrefillEmail && !email) {
      setEmail(authPrefillEmail);
    }
  }, [authPrefillEmail]);

  useEffect(() => {
    if (oauthError) {
      setError(oauthError);
    }
  }, [oauthError]);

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

  // Seed onboarding identity fields when entering onboarding-identity
  useEffect(() => {
    if (authModalStep === 'onboarding-identity' && currentUser) {
      const initialDisplay =
        currentUser.displayName && currentUser.displayName !== 'CHOP Customer'
          ? currentUser.displayName
          : currentUser.email
            ? currentUser.email.split('@')[0]
            : '';
      setDisplayName((prev) => prev || initialDisplay);
      if (currentUser.username) {
        setUsernameInput(currentUser.username);
      } else if (!usernameInput && initialDisplay) {
        const baseHandle = normalizeUsername(initialDisplay.replace(/[^a-zA-Z0-9_]/g, '')).slice(0, 16);
        if (baseHandle.length >= 3) {
          setUsernameInput(baseHandle);
        }
      }
    }
  }, [authModalStep, currentUser?.id]);

  // Debounced live username availability check
  useEffect(() => {
    if (authModalStep !== 'onboarding-identity') return;
    const raw = usernameInput.trim();
    if (!raw) {
      setUsernameCheckState({ checking: false, available: null, suggestions: [] });
      return;
    }

    const localFormat = validateUsernameFormat(raw);
    if (!localFormat.valid) {
      setUsernameCheckState({
        checking: false,
        available: false,
        error: localFormat.error,
        suggestions: [],
      });
      return;
    }

    let cancelled = false;
    setUsernameCheckState((prev) => ({ ...prev, checking: true, error: undefined }));
    const timer = setTimeout(async () => {
      const res = await authService.checkUsernameAvailability(raw, currentUser?.id);
      if (cancelled) return;
      setUsernameCheckState({
        checking: false,
        available: res.available,
        error: res.error,
        suggestions: res.suggestions,
      });
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [usernameInput, authModalStep, currentUser?.id]);

  // Escape key closes modal unless inside active identity setup
  useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'Escape' &&
        authModalStep !== 'onboarding-identity' &&
        authModalStep !== 'onboarding-prefs'
      ) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthModalOpen, authModalStep, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const passwordStrength = validatePasswordStrength(password);
  const cleanEmail = email.trim().toLowerCase();
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      e.target === e.currentTarget &&
      authModalStep !== 'onboarding-identity' &&
      authModalStep !== 'onboarding-prefs'
    ) {
      closeAuthModal();
    }
  };

  const handleGoogleContinue = async () => {
    if (submitLockRef.current || isLoading || isGoogleLoading) return;
    setError('');
    clearOAuthError();
    if (isNetworkOffline()) {
      setOffline(true);
      setError('You appear to be offline. Connect to the internet to continue with Google.');
      return;
    }
    submitLockRef.current = true;
    setIsGoogleLoading(true);
    try {
      const res = await signInWithGoogle();
      if (res.error) {
        setError(res.error);
      }
    } finally {
      setIsGoogleLoading(false);
      submitLockRef.current = false;
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isLoading || isGoogleLoading) return;

    setError('');
    clearOAuthError();

    if (isNetworkOffline()) {
      setOffline(true);
      setError('You appear to be offline. Check your connection and try again.');
      return;
    }

    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    if (emailMode === 'signup' && !passwordStrength.valid) {
      setError('Password must be at least 8 characters with at least 1 letter and 1 number.');
      return;
    }

    if (emailMode === 'signin' && !password) {
      setError('Please enter your password to sign in.');
      return;
    }

    submitLockRef.current = true;
    setIsLoading(true);
    try {
      if (emailMode === 'signup') {
        await registerCustomer({
          email: cleanEmail,
          password,
          preferredLocation: selectedLocation,
        });
        setPassword('');
      } else if (emailMode === 'signin') {
        await loginCustomer(cleanEmail, password);
        setPassword('');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your details and try again.');
    } finally {
      setIsLoading(false);
      submitLockRef.current = false;
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isLoading) return;
    setError('');

    if (!isEmailValid) {
      setError('Enter the email address associated with your CHOP account.');
      return;
    }

    submitLockRef.current = true;
    setIsLoading(true);
    try {
      const res = await recoverCustomerPassword(cleanEmail);
      if (!res.success) {
        setError(res.error || 'Could not send reset email.');
      } else {
        setForgotSent(true);
      }
    } finally {
      setIsLoading(false);
      submitLockRef.current = false;
    }
  };

  const handleRecoveryResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isLoading) return;
    setError('');
    const strength = validatePasswordStrength(newRecoveryPassword);
    if (!strength.valid) {
      setError('New password must be at least 8 characters and include a letter and number.');
      return;
    }
    submitLockRef.current = true;
    setIsLoading(true);
    try {
      const res = await changeCustomerPassword(newRecoveryPassword);
      if (!res.success) {
        setError(res.error || 'Could not update password.');
      } else {
        setRecoveryDone(true);
        setNewRecoveryPassword('');
      }
    } finally {
      setIsLoading(false);
      submitLockRef.current = false;
    }
  };

  const handleIdentitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current || isLoading) return;
    setError('');

    const cleanDisplay = displayName.trim();
    if (!cleanDisplay || cleanDisplay.length < 2) {
      setError('Tell us what name you prefer (at least 2 characters).');
      return;
    }

    const format = validateUsernameFormat(usernameInput);
    if (!format.valid) {
      setError(format.error || 'Invalid CHOP username.');
      return;
    }

    submitLockRef.current = true;
    setIsLoading(true);
    try {
      const res = await updateCustomerProfile({
        displayName: cleanDisplay,
        username: format.normalized,
        onboardingCompleted: false,
      });
      if (res.error) {
        setError(res.error);
        const retryAvail = await authService.checkUsernameAvailability(format.normalized, currentUser?.id);
        setUsernameCheckState({
          checking: false,
          available: retryAvail.available,
          error: retryAvail.error,
          suggestions: retryAvail.suggestions,
        });
        return;
      }
      setAuthModalStep('onboarding-prefs');
    } finally {
      setIsLoading(false);
      submitLockRef.current = false;
    }
  };

  const handleFinishPreferences = async (skip: boolean) => {
    if (submitLockRef.current || isLoading) return;
    setError('');
    submitLockRef.current = true;
    setIsLoading(true);
    try {
      const res = await updateCustomerProfile({
        foodPreferences: skip ? [] : selectedPrefs,
        onboardingCompleted: true,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      closeAuthModal();
    } finally {
      setIsLoading(false);
      submitLockRef.current = false;
    }
  };

  const togglePreference = (slug: MainCategorySlug) => {
    setSelectedPrefs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-sm text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A] focus:ring-2 focus:ring-[#C45B3A]/15 transition-colors';

  const labelClass = 'block text-xs font-bold text-[var(--chop-text)] mb-1.5';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="CHOP Customer Authentication"
      onClick={handleBackdropClick}
    >
      <div className="bg-[var(--chop-bg)] rounded-t-3xl sm:rounded-3xl border border-[var(--chop-border)] shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[92vh]">

        {/* ── Header ── */}
        <div className="bg-[var(--chop-card)] px-6 pt-5 pb-4 border-b border-[var(--chop-border)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg bg-[var(--chop-btn-primary-bg)] flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5" aria-hidden="true">
                    <path
                      d="M5 12C5 16.4183 8.58172 20 13 20C17.4183 20 21 16.4183 21 12H5Z"
                      className="fill-[var(--chop-btn-primary-text)]"
                    />
                    <path d="M10 7C9.5 8 10 9 10.5 10" stroke="#C45B3A" strokeWidth="1.75" strokeLinecap="round" />
                    <path d="M14 6C13.5 7.5 14.5 8.5 15 9.5" stroke="#C45B3A" strokeWidth="1.75" strokeLinecap="round" />
                  </svg>
                </div>
                <span className="font-display text-lg font-black text-[var(--chop-text)] leading-none">
                  CHOP<span className="text-[#C45B3A]">.</span>
                </span>
              </div>

              <h2 className="font-display text-xl font-black text-[var(--chop-text)] leading-tight">
                {authModalStep === 'welcome' &&
                  (emailMode === 'forgot'
                    ? 'Reset your password'
                    : emailMode === 'signup'
                      ? 'Join CHOP in seconds'
                      : 'Welcome to CHOP')}
                {authModalStep === 'verify-email' && 'Check your email'}
                {authModalStep === 'onboarding-identity' && 'What should we call you?'}
                {authModalStep === 'onboarding-prefs' && 'What do you enjoy eating?'}
                {authModalStep === 'recovery-reset' && 'Choose a new password'}
              </h2>

              <p className="text-xs text-[var(--chop-muted)] mt-1">
                {authModalStep === 'welcome' &&
                  (emailMode === 'forgot'
                    ? 'Enter your email and we will send a secure reset link.'
                    : 'Good food in Ijebu Ode and Ijagun, closer to you.')}
                {authModalStep === 'verify-email' &&
                  'Confirm your email address to activate your CHOP profile.'}
                {authModalStep === 'onboarding-identity' &&
                  'Pick how kitchens and CHOP greet you. Your email stays private.'}
                {authModalStep === 'onboarding-prefs' &&
                  'Optional — pick categories you love so discovery feels personal.'}
                {authModalStep === 'recovery-reset' &&
                  'Set a strong password for your CHOP customer account.'}
              </p>
            </div>

            {authModalStep !== 'onboarding-identity' && (
              <button
                type="button"
                onClick={closeAuthModal}
                className="p-2 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)] transition-colors shrink-0"
                aria-label="Close authentication modal"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* ── Scrollable Body ── */}
        <div className="p-6 overflow-y-auto space-y-4">

          {/* Offline Banner */}
          {offline && (
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
              <WifiOff className="w-4 h-4 shrink-0" />
              <span>You are offline. Reconnect to sign in or finish setting up your account.</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-xs font-medium flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="flex-1">{error}</span>
            </div>
          )}

          {/* ── STEP 1: WELCOME (GOOGLE OR EMAIL) ── */}
          {authModalStep === 'welcome' && (
            <div className="space-y-4">
              {emailMode !== 'forgot' && (
                <>
                  {/* Option A: Google Sign-In */}
                  <button
                    type="button"
                    onClick={handleGoogleContinue}
                    disabled={isLoading || isGoogleLoading}
                    className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-white text-[#1F1F1F] border border-[#DADCE0] hover:bg-[#F8F9FA] active:bg-[#F1F3F4] text-sm font-semibold flex items-center justify-center gap-3 transition-colors shadow-2xs disabled:opacity-60"
                  >
                    <GoogleMark />
                    <span>{isGoogleLoading ? 'Connecting to Google…' : 'Continue with Google'}</span>
                  </button>

                  {/* Divider */}
                  <div className="relative flex items-center py-0.5">
                    <div className="flex-grow border-t border-[var(--chop-border)]" />
                    <span className="shrink-0 mx-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--chop-muted)]">
                      or with email
                    </span>
                    <div className="flex-grow border-t border-[var(--chop-border)]" />
                  </div>

                  {/* Option B Mode Switcher */}
                  <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--chop-surface)] border border-[var(--chop-border)] gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode('signin');
                        setError('');
                        clearOAuthError();
                      }}
                      className={`py-2 rounded-lg text-xs font-bold transition-colors ${emailMode === 'signin'
                        ? 'bg-[var(--chop-card)] text-[var(--chop-text)] shadow-2xs'
                        : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                        }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmailMode('signup');
                        setError('');
                        clearOAuthError();
                      }}
                      className={`py-2 rounded-lg text-xs font-bold transition-colors ${emailMode === 'signup'
                        ? 'bg-[var(--chop-card)] text-[var(--chop-text)] shadow-2xs'
                        : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
                        }`}
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Minimal Email + Password Form */}
                  <form onSubmit={handleEmailAuthSubmit} className="space-y-3.5" noValidate>
                    <div>
                      <label className={labelClass} htmlFor="chop-auth-email">
                        Email Address
                      </label>
                      <input
                        id="chop-auth-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[var(--chop-text)]" htmlFor="chop-auth-password">
                          Password
                        </label>
                        {emailMode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEmailMode('forgot');
                              setForgotSent(false);
                              setError('');
                            }}
                            className="text-[11px] font-semibold text-[#C45B3A] hover:underline"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          id="chop-auth-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={emailMode === 'signup' ? 'new-password' : 'current-password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={
                            emailMode === 'signup' ? 'Create a password (min. 8 characters)' : 'Enter your password'
                          }
                          className={`${inputClass} pr-11`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>

                      {emailMode === 'signup' && password.length > 0 && (
                        <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px]">
                          <span className={passwordStrength.hasMinLength ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[var(--chop-muted)]'}>
                            {passwordStrength.hasMinLength ? '✓' : '•'} 8+ chars
                          </span>
                          <span className={passwordStrength.hasLetter ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[var(--chop-muted)]'}>
                            {passwordStrength.hasLetter ? '✓' : '•'} 1 letter
                          </span>
                          <span className={passwordStrength.hasNumber ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[var(--chop-muted)]'}>
                            {passwordStrength.hasNumber ? '✓' : '•'} 1 number
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading || isGoogleLoading}
                      className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <span>
                        {isLoading
                          ? emailMode === 'signup'
                            ? 'Creating account…'
                            : 'Signing in…'
                          : emailMode === 'signup'
                            ? 'Create Account'
                            : 'Sign In'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </>
              )}

              {/* Forgot Password Sub-view */}
              {emailMode === 'forgot' && (
                <div className="space-y-4">
                  {forgotSent ? (
                    <div className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center space-y-2.5">
                      <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
                        <Check className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">
                        Reset link sent
                      </h3>
                      <p className="text-xs text-[var(--chop-muted)] leading-relaxed">
                        If a CHOP account exists for <strong className="text-[var(--chop-text)]">{cleanEmail}</strong>, check your inbox to reset your password.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEmailMode('signin');
                          setForgotSent(false);
                          setError('');
                        }}
                        className="text-xs font-bold text-[#C45B3A] hover:underline pt-1"
                      >
                        Back to Sign In
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleForgotSubmit} className="space-y-3.5">
                      <div>
                        <label className={labelClass} htmlFor="chop-forgot-email">
                          Account Email Address
                        </label>
                        <input
                          id="chop-forgot-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={inputClass}
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs sm:text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                      >
                        {isLoading ? 'Sending reset link…' : 'Send Password Reset Link'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEmailMode('signin');
                          setError('');
                        }}
                        className="w-full text-center text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)] py-1"
                      >
                        &larr; Back to Sign In
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Vendor Portal Switch */}
              <div className="pt-3 border-t border-[var(--chop-border)] flex items-center justify-between text-xs">
                <span className="text-[var(--chop-muted)]">Own a kitchen or restaurant?</span>
                <button
                  type="button"
                  onClick={() => {
                    closeAuthModal();
                    setActiveView('for-vendors');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="font-bold text-[var(--chop-text)] hover:text-[#C45B3A] inline-flex items-center gap-1 transition-colors"
                >
                  <Store className="w-3.5 h-3.5 text-[#C45B3A]" />
                  <span>Vendor Portal &rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 2: VERIFY EMAIL ── */}
          {authModalStep === 'verify-email' && (
            <div className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#C45B3A]/10 text-[#C45B3A] flex items-center justify-center mx-auto">
                <MailCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display font-bold text-base text-[var(--chop-text)]">
                  Verify your email address
                </h3>
                <p className="text-xs text-[var(--chop-muted)] leading-relaxed">
                  We sent a confirmation link to{' '}
                  <strong className="text-[var(--chop-text)]">
                    {pendingVerificationEmail || cleanEmail}
                  </strong>
                  . Open the link in your inbox, then sign in to finish setting up your CHOP username.
                </p>
              </div>

              {resendSuccess && (
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Confirmation email resent. Check your inbox or spam folder.
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={async () => {
                    setIsLoading(true);
                    const target = pendingVerificationEmail || cleanEmail;
                    const res = await resendCustomerVerification(target);
                    setIsLoading(false);
                    if (!res.success && res.error) {
                      setError(res.error);
                    } else {
                      setResendSuccess(true);
                    }
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Resend Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthModalStep('welcome');
                    setEmailMode('signin');
                    setError('');
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
                >
                  Return to Sign In
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 3: CUSTOMER IDENTITY ("What should we call you?") ── */}
          {authModalStep === 'onboarding-identity' && (
            <form onSubmit={handleIdentitySubmit} className="space-y-4">
              <div>
                <label className={labelClass} htmlFor="chop-display-name">
                  Preferred Display Name
                </label>
                <input
                  id="chop-display-name"
                  type="text"
                  required
                  maxLength={40}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Hassan"
                  className={inputClass}
                />
                <p className="text-[11px] text-[var(--chop-muted)] mt-1">
                  Does not have to be your legal name. Shown on greetings and orders.
                </p>
              </div>

              <div>
                <label className={labelClass} htmlFor="chop-username">
                  Unique CHOP Username
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#C45B3A]">
                    @
                  </span>
                  <input
                    id="chop-username"
                    type="text"
                    required
                    maxLength={20}
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={usernameInput}
                    onChange={(e) =>
                      setUsernameInput(e.target.value.replace(/^@+/, '').toLowerCase())
                    }
                    placeholder="hassaneats"
                    className={`${inputClass} pl-8`}
                  />
                </div>

                {/* Live availability status */}
                <div className="mt-1.5 min-h-[18px] text-[11px]">
                  {usernameCheckState.checking && (
                    <span className="text-[var(--chop-muted)]">Checking availability…</span>
                  )}
                  {!usernameCheckState.checking && usernameCheckState.available === true && (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      ✓ @{normalizeUsername(usernameInput)} is available
                    </span>
                  )}
                  {!usernameCheckState.checking && usernameCheckState.available === false && (
                    <span className="text-red-600 dark:text-red-400 font-medium">
                      {usernameCheckState.error || 'Username unavailable'}
                    </span>
                  )}
                </div>

                {/* Suggested Alternatives if taken */}
                {usernameCheckState.suggestions.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <span className="text-[11px] text-[var(--chop-muted)] block">
                      Try an available handle:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {usernameCheckState.suggestions.map((alt) => (
                        <button
                          key={alt}
                          type="button"
                          onClick={() => setUsernameInput(alt)}
                          className="px-2.5 py-1 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text)] hover:border-[#C45B3A]"
                        >
                          @{alt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || usernameCheckState.checking || usernameCheckState.available === false}
                className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isLoading ? 'Saving identity…' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* ── STEP 4: OPTIONAL FOOD PREFERENCES ("What do you enjoy eating?") ── */}
          {authModalStep === 'onboarding-prefs' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {FOOD_CATEGORIES.filter((c) => c.isActive).map((cat) => {
                  const selected = selectedPrefs.includes(cat.slug);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => togglePreference(cat.slug)}
                      aria-pressed={selected}
                      className={`px-3 py-2 rounded-full text-xs font-semibold border transition-colors ${selected
                        ? 'bg-[#C45B3A] text-white border-[#C45B3A]'
                        : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/50'
                        }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleFinishPreferences(false)}
                  className="flex-1 min-h-[46px] py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-[#C45B3A]" />
                  <span>{isLoading ? 'Saving…' : 'Save & Start Exploring'}</span>
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleFinishPreferences(true)}
                  className="py-2.5 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold hover:opacity-90"
                >
                  Skip for now
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 5: PASSWORD RESET CALLBACK ── */}
          {authModalStep === 'recovery-reset' && (
            <div className="space-y-4">
              {recoveryDone ? (
                <div className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center space-y-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
                    <Check className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">
                    Password updated
                  </h3>
                  <p className="text-xs text-[var(--chop-muted)]">
                    Your CHOP account password has been updated securely.
                  </p>
                  <button
                    type="button"
                    onClick={closeAuthModal}
                    className="py-2 px-5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold"
                  >
                    Continue to CHOP
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRecoveryResetSubmit} className="space-y-3.5">
                  <div>
                    <label className={labelClass} htmlFor="chop-recovery-pw">
                      New Password
                    </label>
                    <input
                      id="chop-recovery-pw"
                      type="password"
                      required
                      value={newRecoveryPassword}
                      onChange={(e) => setNewRecoveryPassword(e.target.value)}
                      placeholder="At least 8 characters with letter & number"
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold hover:opacity-90 disabled:opacity-50"
                  >
                    {isLoading ? 'Updating…' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
