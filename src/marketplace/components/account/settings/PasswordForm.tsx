import React, { useState } from 'react';
import { Lock, Shield } from 'lucide-react';
import { validatePasswordStrength } from '../../../lib/authRules';
import { useStore } from '../../../lib/store';
import { cardClass, inputClass, labelClass, primaryButton } from '../../common/styles';
import { FormStatus, type Status } from './FormStatus';

export const PasswordForm: React.FC = () => {
  const { currentUser, changeCustomerPassword } = useStore();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  if (!currentUser) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validatePasswordStrength(next).valid) {
      setStatus({ tone: 'error', text: 'Use 8+ characters with a letter and a number.' });
      return;
    }
    setBusy(true);
    const result = await changeCustomerPassword(next, currentUser.hasPassword ? current : undefined);
    setBusy(false);
    if (result.success) {
      setCurrent('');
      setNext('');
    }
    setStatus(result.success ? { tone: 'ok', text: 'Password updated. Other devices were signed out.' } : { tone: 'error', text: result.error ?? 'Could not update password.' });
  };

  return (
    <form onSubmit={submit} className={`${cardClass} space-y-2.5 text-xs`} noValidate>
      <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
        <Lock className="w-4 h-4 text-[#C45B3A]" />
        Account Security
      </h4>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-[var(--chop-muted)] font-semibold">Sign-in methods:</span>
        {currentUser.hasPassword && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold">
            <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            Password
          </span>
        )}
        {currentUser.googleLinked && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--chop-surface)] text-[var(--chop-text)] font-semibold">
            <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            Google
          </span>
        )}
      </div>
      <FormStatus status={status} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {currentUser.hasPassword && (
          <div>
            <label className={labelClass} htmlFor="settings-current-password">
              Current password
            </label>
            <input id="settings-current-password" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
          </div>
        )}
        <div>
          <label className={labelClass} htmlFor="settings-new-password">
            {currentUser.hasPassword ? 'New password' : 'Set a password'}
          </label>
          <input id="settings-new-password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} placeholder="8+ chars, letter & number" className={inputClass} />
        </div>
      </div>
      <button type="submit" disabled={busy} className={primaryButton}>
        {busy ? 'Saving…' : 'Save Password'}
      </button>
    </form>
  );
};
