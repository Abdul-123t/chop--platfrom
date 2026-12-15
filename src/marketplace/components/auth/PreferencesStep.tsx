import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useStore } from '../../lib/store';
import type { MainCategorySlug } from '../../types';
import { PreferenceChips } from './PreferenceChips';

export const PreferencesStep: React.FC<{ onDone: () => void; onError: (message: string) => void }> = ({ onDone, onError }) => {
  const { updateCustomerProfile, currentUser } = useStore();
  const [selected, setSelected] = useState<MainCategorySlug[]>(currentUser?.foodPreferences ?? []);
  const [busy, setBusy] = useState(false);

  const finish = async (skip: boolean) => {
    onError('');
    setBusy(true);
    const result = await updateCustomerProfile({ foodPreferences: skip ? [] : selected, onboardingCompleted: true });
    setBusy(false);
    if (result.error) onError(result.error);
    else onDone();
  };

  return (
    <div className="space-y-4">
      <PreferenceChips selected={selected} onToggle={(slug) => setSelected((current) => (current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]))} />
      <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => finish(false)}
          className="flex-1 min-h-[44px] py-2.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-[#C45B3A]" />
          <span>{busy ? 'Saving…' : 'Save & Start Exploring'}</span>
        </button>
        <button type="button" disabled={busy} onClick={() => finish(true)} className="py-2.5 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text-body)] text-xs font-semibold hover:opacity-90">
          Skip for now
        </button>
      </div>
    </div>
  );
};
