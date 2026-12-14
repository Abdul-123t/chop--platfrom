import React, { useState } from 'react';
import { MailCheck, RefreshCw } from 'lucide-react';
import { useStore } from '../../lib/store';

export const VerifyEmailStep: React.FC<{ onError: (message: string) => void }> = ({ onError }) => {
  const { currentUser, pendingVerificationEmail, resendCustomerVerification, closeAuthModal } = useStore();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const email = currentUser?.email || pendingVerificationEmail || '';

  const resend = async () => {
    setBusy(true);
    const result = await resendCustomerVerification();
    setBusy(false);
    if (!result.success) onError(result.error ?? 'Could not send the email.');
    else setSent(true);
  };

  return (
    <div className="p-5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-center space-y-3.5">
      <div className="w-12 h-12 rounded-2xl bg-[#C45B3A]/10 text-[#C45B3A] flex items-center justify-center mx-auto">
        <MailCheck className="w-6 h-6" />
      </div>
      <div className="space-y-1.5">
        <h3 className="font-display font-bold text-base text-[var(--chop-text)]">Verify your email address</h3>
        <p className="text-xs text-[var(--chop-muted)] leading-relaxed">
          We sent a confirmation link to <strong className="text-[var(--chop-text)]">{email}</strong>. Verifying links past orders placed with this email to your account.
        </p>
      </div>
      {sent && <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Email sent again. Check your inbox or spam folder.</p>}
      <div className="flex flex-col sm:flex-row gap-2 pt-1">
        <button
          type="button"
          disabled={busy}
          onClick={resend}
          className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{busy ? 'Sending…' : 'Resend Email'}</span>
        </button>
        <button type="button" onClick={closeAuthModal} className="flex-1 py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90">
          Start Exploring
        </button>
      </div>
    </div>
  );
};
