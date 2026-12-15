import React from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';

interface StatePanelProps {
  icon?: LucideIcon;
  title: string;
  text?: string;
  action?: { label: string; onClick: () => void };
  loading?: boolean;
  tone?: 'neutral' | 'error';
  compact?: boolean;
}

export const StatePanel: React.FC<StatePanelProps> = ({ icon: Icon, title, text, action, loading, tone = 'neutral', compact }) => (
  <div
    role={tone === 'error' ? 'alert' : undefined}
    className={`text-center rounded-2xl border border-[var(--chop-border)] bg-[var(--chop-card)] ${compact ? 'py-6 px-4' : 'py-10 px-6'} space-y-2`}
  >
    <div
      className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center ${
        tone === 'error' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300' : 'bg-[var(--chop-surface)] text-[#C45B3A]'
      }`}
    >
      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : Icon ? <Icon className="w-5 h-5" /> : null}
    </div>
    <p className="font-display font-bold text-sm text-[var(--chop-text)]">{title}</p>
    {text && <p className="text-xs text-[var(--chop-muted)] max-w-xs mx-auto">{text}</p>}
    {action && (
      <button
        type="button"
        onClick={action.onClick}
        className="mt-1 py-1.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90"
      >
        {action.label}
      </button>
    )}
  </div>
);
