import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import { isEmail } from '../../../lib/authRules';
import { useStore } from '../../../lib/store';
import { cardClass, inputClass, secondaryButton } from '../../common/styles';
import { FormStatus, type Status } from './FormStatus';

export const EmailCard: React.FC = () => {
  const { currentUser, updateCustomerEmail, resendCustomerVerification } = useStore();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => setEmail(currentUser?.email ?? ''), [currentUser?.email]);
  if (!currentUser) return null;

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isEmail(email)) {
      setStatus({ tone: 'error', text: 'Enter a valid email address.' });
      return;
    }
    setBusy(true);
    const result = await updateCustomerEmail(email);
    setBusy(false);
    setStatus(result.success ? { tone: 'ok', text: 'Email saved. Check your inbox to verify it.' } : { tone: 'error', text: result.error ?? 'Could not update your email.' });
  };

  const resend = async () => {
    setBusy(true);
    const result = await resendCustomerVerification();
    setBusy(false);
    setStatus(result.success ? { tone: 'ok', text: 'Verification email sent.' } : { tone: 'error', text: result.error ?? 'Could not send the email.' });
  };

  return (
    <form onSubmit={save} className={`${cardClass} space-y-2.5 text-xs`} noValidate>
      <div className="flex items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
          <Mail className="w-4 h-4 text-[#C45B3A]" />
          Email
        </h4>
        {currentUser.email && (
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              currentUser.emailVerified ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
            }`}
          >
            {currentUser.emailVerified ? 'Verified' : 'Not verified'}
          </span>
        )}
      </div>
      <p className="text-[11px] text-[var(--chop-muted)]">Used for sign in and receipts. Verifying links orders placed with this email to your account.</p>
      <FormStatus status={status} />
      <div className="flex gap-2">
        <input aria-label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
        <button type="submit" disabled={busy || email.trim().toLowerCase() === currentUser.email} className={`${secondaryButton} shrink-0`}>
          Update
        </button>
      </div>
      {currentUser.email && !currentUser.emailVerified && (
        <button type="button" disabled={busy} onClick={resend} className="text-[11px] font-semibold text-[#C45B3A] hover:underline disabled:opacity-50">
          Resend verification email
        </button>
      )}
    </form>
  );
};
