import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  tone?: 'neutral' | 'ok' | 'error';
  spin?: boolean;
  children?: React.ReactNode;
}

const TONES = {
  neutral: 'bg-[#C45B3A]/10 text-[#C45B3A]',
  ok: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
  error: 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300',
};

export const PageCard: React.FC<Props> = ({ icon: Icon, title, subtitle, tone = 'neutral', spin, children }) => (
  <section className="max-w-md mx-auto px-4 py-10 sm:py-16">
    <div className="p-5 sm:p-6 rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-4">
      <div className="text-center space-y-2">
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mx-auto ${TONES[tone]}`}>
          <Icon className={`w-5 h-5 ${spin ? 'animate-spin' : ''}`} />
        </div>
        <h1 className="font-display text-lg font-black text-[var(--chop-text)]">{title}</h1>
        {subtitle && <p className="text-xs text-[var(--chop-muted)]">{subtitle}</p>}
      </div>
      {children}
    </div>
  </section>
);
