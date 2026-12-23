import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { usernameSuggestions, validateUsernameFormat } from '../../lib/authRules';
import { useStore } from '../../lib/store';
import { authInput, authLabel, authPrimary } from './authStyles';
import { UsernameField } from './UsernameField';
import { useUsernameCheck } from './useUsernameCheck';

export const IdentityStep: React.FC<{ onDone: () => void; onError: (message: string) => void }> = ({ onDone, onError }) => {
  const { currentUser, authToken, updateCustomerProfile } = useStore();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const check = useUsernameCheck(username, currentUser?.username, authToken);

  useEffect(() => {
    if (!currentUser) return;
    const rawEmailBase = currentUser.email ? currentUser.email.split('@')[0] ?? '' : '';
    const base = currentUser.displayName && currentUser.displayName !== 'CHOP customer' ? currentUser.displayName : rawEmailBase;
    setDisplayName((current) => current || base);
    const cleaned = base.replace(/\s+/g, '');
    const candidate = cleaned ? (usernameSuggestions(cleaned)[0] ?? '').replace(/_eats$/, '') : '';
    setUsername((current) => current || currentUser.username || candidate);
  }, [currentUser?.id]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    onError('');
    if (displayName.trim().length < 2) {
      onError('Tell us what name you prefer (at least 2 characters).');
      return;
    }
    const format = validateUsernameFormat(username);
    if (!format.valid) {
      onError(format.error ?? 'Choose a valid username.');
      return;
    }
    setBusy(true);
    const result = await updateCustomerProfile({ displayName: displayName.trim(), username: format.normalized });
    setBusy(false);
    if (result.error) onError(result.error);
    else onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label className={authLabel} htmlFor="chop-display-name">
          Preferred Display Name
        </label>
        <input id="chop-display-name" maxLength={40} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="e.g. Hassan" className={authInput} />
        <p className="text-[11px] text-[var(--chop-muted)] mt-1">Shown on greetings and your reviews. It does not have to be your legal name.</p>
      </div>
      <div>
        <label className={authLabel} htmlFor="chop-username">
          Unique CHOP Username
        </label>
        <UsernameField id="chop-username" value={username} onChange={setUsername} state={check} inputClassName={authInput} />
      </div>
      <button type="submit" disabled={busy || check.checking || (check.touched && !check.available)} className={authPrimary}>
        <span>{busy ? 'Saving…' : 'Continue'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};
