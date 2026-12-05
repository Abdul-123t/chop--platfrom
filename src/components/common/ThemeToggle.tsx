import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { ThemePreference, useTheme } from '../../lib/theme';

interface ThemeToggleProps {
  variant?: 'segmented' | 'compact';
  className?: string;
}

const OPTIONS: { value: ThemePreference; label: string; icon: React.ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" aria-hidden="true" /> },
  { value: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" aria-hidden="true" /> },
  { value: 'system', label: 'System', icon: <Monitor className="w-3.5 h-3.5" aria-hidden="true" /> },
];

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'segmented',
  className = '',
}) => {
  const { theme, setTheme } = useTheme();

  if (variant === 'compact') {
    const currentIndex = OPTIONS.findIndex((o) => o.value === theme);
    const nextOption = OPTIONS[(currentIndex + 1) % OPTIONS.length];
    const activeOption = OPTIONS[currentIndex] || OPTIONS[2];

    return (
      <button
        type="button"
        onClick={() => setTheme(nextOption.value)}
        aria-label={`Theme: ${activeOption.label}. Switch to ${nextOption.label}`}
        title={`Theme: ${activeOption.label} (tap to switch to ${nextOption.label})`}
        className={`inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full border border-[var(--chop-border)] bg-[var(--chop-card)] text-xs font-semibold text-[var(--chop-text)] hover:bg-[var(--chop-surface)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${className}`}
      >
        <span className="text-[#C45B3A]">{activeOption.icon}</span>
        <span className="hidden lg:inline">{activeOption.label}</span>
      </button>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label="Theme preference"
      className={`inline-flex p-1 rounded-xl bg-[var(--chop-surface)] border border-[var(--chop-border)] gap-1 ${className}`}
    >
      {OPTIONS.map((opt) => {
        const isActive = theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => setTheme(opt.value)}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
              isActive
                ? 'bg-[var(--chop-card)] text-[var(--chop-text)] shadow-xs border border-[var(--chop-border)]'
                : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
            }`}
          >
            <span className={isActive ? 'text-[#C45B3A]' : ''}>{opt.icon}</span>
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};
