import React, { useEffect, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { customerApi } from '../api/customerApi';
import { validatePasswordStrength } from '../lib/authRules';
import { useStore } from '../lib/store';
import { errorBox, inputClass, labelClass, primaryButton } from '../components/common/styles';
import { PageCard } from './PageCard';

export const ResetPasswordPage: React.FC = () => {
  const { completeOAuth, navigateTo, openSignIn } = useStore();
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Reset password · CHOP';
  }, []);

  if (!token) {
    return (
      <PageCard icon={KeyRound} tone="error" title="This reset link is incomplete" subtitle="Open the latest link from your email, or request a new one.">
        <button type="button" onClick={() => openSignIn()} className={`${primaryButton} w-full`}>
          Request a new link
        </button>
      </PageCard>
    );
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validatePasswordStrength(password).valid) {
      setError('Use 8+ characters with at least a letter and a number.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const session = await customerApi.reset(token, password);
      await completeOAuth(session.token, session.expiresAt);
      navigateTo('/account', { replace: true });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not reset your password.');
      setBusy(false);
    }
  };

  return (
    <PageCard icon={KeyRound} title="Choose a new password" subtitle="Set a strong password for your CHOP account.">
      <form onSubmit={submit} className="space-y-3" noValidate>
        {error && <div className={errorBox}>{error}</div>}
        <div>
          <label className={labelClass} htmlFor="reset-password">
            New password
          </label>
          <input id="reset-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="reset-confirm">
            Confirm password
          </label>
          <input id="reset-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
        </div>
        <button type="submit" disabled={busy} className={`${primaryButton} w-full py-2.5`}>
          {busy ? 'Saving…' : 'Save new password'}
        </button>
      </form>
    </PageCard>
  );
};
