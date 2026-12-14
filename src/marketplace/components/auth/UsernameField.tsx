import React from 'react';
import { normalizeUsername } from '../../lib/authRules';
import type { UsernameState } from './useUsernameCheck';

interface Props {
  id: string;
  value: string;
  onChange: (value: string) => void;
  state: UsernameState;
  inputClassName: string;
}

export const UsernameField: React.FC<Props> = ({ id, value, onChange, state, inputClassName }) => (
  <div>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#C45B3A]">@</span>
      <input
        id={id}
        required
        maxLength={20}
        autoCapitalize="none"
        autoCorrect="off"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/^@+/, '').toLowerCase())}
        placeholder="hassaneats"
        className={`${inputClassName} pl-8`}
      />
    </div>
    <div className="mt-1.5 min-h-[18px] text-[11px]" aria-live="polite">
      {state.checking && <span className="text-[var(--chop-muted)]">Checking availability…</span>}
      {!state.checking && state.touched && state.available && (
        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">✓ @{normalizeUsername(value)} is available</span>
      )}
      {!state.checking && state.touched && !state.available && (
        <span className="text-red-600 dark:text-red-400 font-medium">{state.error || 'Username unavailable'}</span>
      )}
    </div>
    {state.suggestions.length > 0 && (
      <div className="mt-1 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-[var(--chop-muted)]">Try:</span>
        {state.suggestions.map((alt) => (
          <button
            key={alt}
            type="button"
            onClick={() => onChange(alt)}
            className="px-2.5 py-0.5 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] text-[11px] font-semibold text-[var(--chop-text)] hover:border-[#C45B3A]"
          >
            @{alt}
          </button>
        ))}
      </div>
    )}
  </div>
);
