import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { isEmail, isPhone } from '../../lib/authRules';
import { useStore } from '../../lib/store';
import { authInput, authLabel, authPrimary } from './authStyles';

interface Props {
  identifier: string;
  onIdentifier: (value: string) => void;
  onBack: () => void;
  onError: (message: string) => void;
}

export const ForgotForm: React.FC<Props> = ({ identifier, onIdentifier, onBack, onError }) => {
  const { recoverCustomerPassword } = useStore();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = identifier.trim();
    if (!isEmail(value) && !isPhone(value)) {
      onError('Enter the email or phone number on your CHOP account.');
      return;
    }
    setBusy(true);
    const result = await recoverCustomerPassword(value);
    setBusy(false);
    if (!result.success) onError(result.error ?? 'Could not send the reset link.');
    else setSent(true);
  };

  if (sent) {
    return (
      <div className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center space-y-2.5">
        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center mx-auto">
          <Check className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-sm text-[var(--chop-text)]">Reset link sent</h3>
        <p className="text-xs text-[var(--chop-muted)] leading-relaxed">
          If a CHOP account exists for <strong className="text-[var(--chop-text)]">{identifier.trim()}</strong>, we sent a link to reset your password.
        </p>
        <button type="button" onClick={onBack} className="text-xs font-bold text-[#C45B3A] hover:underline pt-1">
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3.5" noValidate>
      <div>
        <label className={authLabel} htmlFor="chop-forgot-identifier">
          Account Email or Phone
        </label>
        <input id="chop-forgot-identifier" value={identifier} onChange={(e) => onIdentifier(e.target.value)} placeholder="you@example.com" className={authInput} />
      </div>
      <button type="submit" disabled={busy} className={authPrimary}>
        {busy ? 'Sending reset link…' : 'Send Password Reset Link'}
      </button>
      <button type="button" onClick={onBack} className="w-full text-center text-xs font-semibold text-[var(--chop-muted)] hover:text-[var(--chop-text)] py-1">
        &larr; Back to Sign In
      </button>
    </form>
  );
};
