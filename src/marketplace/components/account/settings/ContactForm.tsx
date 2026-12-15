import React, { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
import { isPhone } from '../../../lib/authRules';
import { useStore } from '../../../lib/store';
import type { LocationArea } from '../../../types';
import { cardClass, inputClass, labelClass, primaryButton } from '../../common/styles';
import { FormStatus, type Status } from './FormStatus';

export const ContactForm: React.FC = () => {
  const { currentUser, updateCustomerProfile } = useStore();
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState<LocationArea>('ijebu-ode');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    if (!currentUser) return;
    setPhone(currentUser.phone);
    setArea(currentUser.preferredLocation);
  }, [currentUser?.id]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (phone.trim() && !isPhone(phone)) {
      setStatus({ tone: 'error', text: 'Enter a valid phone number.' });
      return;
    }
    setBusy(true);
    const result = await updateCustomerProfile({ phone: phone.trim(), preferredLocation: area });
    setBusy(false);
    setStatus(result.error ? { tone: 'error', text: result.error } : { tone: 'ok', text: 'Contact details saved.' });
  };

  return (
    <form onSubmit={submit} className={`${cardClass} space-y-2.5 text-xs`} noValidate>
      <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
        <Phone className="w-4 h-4 text-[#C45B3A]" />
        Phone &amp; Area
      </h4>
      <FormStatus status={status} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <label className={labelClass} htmlFor="settings-phone">
            WhatsApp number
          </label>
          <input id="settings-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0801 234 5678" className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="settings-area">
            Home area
          </label>
          <select id="settings-area" value={area} onChange={(e) => setArea(e.target.value as LocationArea)} className={inputClass}>
            <option value="ijebu-ode">Ijebu Ode</option>
            <option value="ijagun">Ijagun</option>
          </select>
        </div>
      </div>
      <button type="submit" disabled={busy} className={primaryButton}>
        {busy ? 'Saving…' : 'Save Contact'}
      </button>
    </form>
  );
};
