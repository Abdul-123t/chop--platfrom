import React, { useState } from 'react';
import { Utensils } from 'lucide-react';
import { useStore } from '../../../lib/store';
import type { MainCategorySlug } from '../../../types';
import { PreferenceChips } from '../../auth/PreferenceChips';
import { cardClass } from '../../common/styles';
import { FormStatus, type Status } from './FormStatus';

export const PreferencesCard: React.FC = () => {
  const { currentUser, updateCustomerProfile } = useStore();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  if (!currentUser) return null;
  const selected = currentUser.foodPreferences;

  const toggle = async (slug: MainCategorySlug) => {
    setBusy(true);
    const next = selected.includes(slug) ? selected.filter((entry) => entry !== slug) : [...selected, slug];
    const result = await updateCustomerProfile({ foodPreferences: next });
    setBusy(false);
    setStatus(result.error ? { tone: 'error', text: result.error } : null);
  };

  return (
    <div className={`${cardClass} space-y-2.5 text-xs`}>
      <div className="flex items-center justify-between">
        <h4 className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--chop-text)]">
          <Utensils className="w-4 h-4 text-[#C45B3A]" />
          Food Preferences
        </h4>
        <span className="text-[11px] text-[var(--chop-muted)]">{selected.length} selected</span>
      </div>
      <FormStatus status={status} />
      <PreferenceChips selected={selected} onToggle={toggle} disabled={busy} />
    </div>
  );
};
