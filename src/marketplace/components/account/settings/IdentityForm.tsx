import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { normalizeUsername } from '../../../lib/authRules';
import { useStore } from '../../../lib/store';
import { UsernameField } from '../../auth/UsernameField';
import { useUsernameCheck } from '../../auth/useUsernameCheck';
import { cardClass, inputClass, labelClass, primaryButton } from '../../common/styles';
import { FormStatus, type Status } from './FormStatus';

export const IdentityForm: React.FC = () => {
  const { currentUser, authToken, updateCustomerProfile } = useStore();
  const [fullName, setFullName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const check = useUsernameCheck(username, currentUser?.username, authToken);

  useEffect(() => {
    if (!currentUser) return;
    setFullName(currentUser.fullName);
    setDisplayName(currentUser.displayName);
    setUsername(currentUser.username ?? '');
  }, [currentUser?.id]);

  if (!currentUser) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus(null);
    setBusy(true);
    const changedUsername = normalizeUsername(username) !== normalizeUsername(currentUser.username ?? '');
    const result = await updateCustomerProfile({
      fullName: fullName.trim(),
      displayName: displayName.trim(),
      ...(changedUsername && username.trim() ? { username: normalizeUsername(username) } : {}),
    });
    setBusy(false);
    setStatus(result.error ? { tone: 'error', text: result.error } : { tone: 'ok', text: 'Profile saved.' });
  };

  return (
    <form onSubmit={submit} className={`${cardClass} space-y-2.5 text-xs`} noValidate>
      <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
        <User className="w-4 h-4 text-[#C45B3A]" />
        CHOP Identity
      </h4>
      <FormStatus status={status} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label className={labelClass} htmlFor="settings-display">
            Display name
          </label>
          <input id="settings-display" maxLength={40} value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="settings-fullname">
            Full name
          </label>
          <input id="settings-fullname" maxLength={80} value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="settings-username">
          Username
        </label>
        <UsernameField id="settings-username" value={username} onChange={setUsername} state={check} inputClassName={inputClass} />
      </div>
      <button type="submit" disabled={busy || check.checking || (check.touched && !check.available)} className={primaryButton}>
        {busy ? 'Saving…' : 'Save Identity'}
      </button>
    </form>
  );
};
