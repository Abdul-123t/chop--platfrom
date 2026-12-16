import React, { useEffect, useState } from 'react';
import { Store } from 'lucide-react';
import { isNetworkOffline } from '../../lib/authRules';
import { useStore } from '../../lib/store';
import { CredentialsForm } from './CredentialsForm';
import { ForgotForm } from './ForgotForm';
// import { GoogleButton } from './GoogleButton';

export type EmailMode = 'signin' | 'signup' | 'forgot';

interface Props {
  mode: EmailMode;
  onMode: (mode: EmailMode) => void;
  onError: (message: string) => void;
}

function tabClass(active: boolean): string {
  return `py-2 rounded-lg text-xs font-bold transition-colors ${
    active ? 'bg-[var(--chop-card)] text-[var(--chop-text)] shadow-2xs' : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
  }`;
}

export const WelcomeStep: React.FC<Props> = ({ mode, onMode, onError }) => {
  // const { config, signInWithGoogle } = useStore();
  const { loginCustomer, registerCustomer, authPrefillEmail, closeAuthModal, setActiveView, clearOAuthError } = useStore();
  const [identifier, setIdentifier] = useState(authPrefillEmail);
  const [busy, setBusy] = useState(false);
  // const [googleBusy, setGoogleBusy] = useState(false);

  useEffect(() => {
    if (authPrefillEmail) setIdentifier((current) => current || authPrefillEmail);
  }, [authPrefillEmail]);

  const switchMode = (next: EmailMode) => {
    onMode(next);
    onError('');
    clearOAuthError();
  };

  // const google = async () => {
  //   if (isNetworkOffline()) {
  //     onError('You appear to be offline. Connect to the internet to continue with Google.');
  //     return;
  //   }
  //   setGoogleBusy(true);
  //   const result = await signInWithGoogle();
  //   if (result.error) {
  //     onError(result.error);
  //     setGoogleBusy(false);
  //   }
  // };

  const submit = async (value: string, password: string) => {
    if (isNetworkOffline()) {
      onError('You appear to be offline. Check your connection and try again.');
      return;
    }
    onError('');
    setBusy(true);
    try {
      if (mode === 'signup') await registerCustomer({ identifier: value, password });
      else await loginCustomer(value, password);
    } catch (caught) {
      onError(caught instanceof Error ? caught.message : 'We could not sign you in. Check your details and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {mode === 'forgot' ? (
        <ForgotForm identifier={identifier} onIdentifier={setIdentifier} onBack={() => switchMode('signin')} onError={onError} />
      ) : (
        <>
          {/* {config.googleSignIn && <GoogleButton loading={googleBusy} disabled={busy || googleBusy} onClick={google} />} */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[var(--chop-surface)] border border-[var(--chop-border)] gap-1">
            <button type="button" onClick={() => switchMode('signin')} className={tabClass(mode === 'signin')}>
              Sign In
            </button>
            <button type="button" onClick={() => switchMode('signup')} className={tabClass(mode === 'signup')}>
              Create Account
            </button>
          </div>
          <CredentialsForm
            mode={mode}
            identifier={identifier}
            onIdentifier={setIdentifier}
            busy={busy}
            onForgot={() => switchMode('forgot')}
            onSubmit={submit}
            onError={onError}
          />
        </>
      )}
      <div className="pt-3 border-t border-[var(--chop-border)] flex items-center justify-between text-xs">
        <span className="text-[var(--chop-muted)]">Own a kitchen or restaurant?</span>
        <button
          type="button"
          onClick={() => {
            closeAuthModal();
            setActiveView('for-vendors');
          }}
          className="font-bold text-[var(--chop-text)] hover:text-[#C45B3A] inline-flex items-center gap-1"
        >
          <Store className="w-3.5 h-3.5 text-[#C45B3A]" />
          <span>Sell on CHOP &rarr;</span>
        </button>
      </div>
    </div>
  );
};
