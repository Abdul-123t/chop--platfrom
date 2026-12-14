export const inputClass =
  'w-full px-3 py-2 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A] focus:ring-2 focus:ring-[#C45B3A]/15';

export const labelClass = 'block text-[11px] font-semibold text-[var(--chop-text-body)] mb-1';

export const sectionLabel = 'text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]';

export const cardClass = 'p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]';

export const primaryButton =
  'py-2 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity';

export const secondaryButton =
  'py-2 px-4 rounded-xl bg-[var(--chop-surface)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity';

export const smallButton =
  'py-1 px-2.5 rounded-lg bg-[var(--chop-bg)] border border-[var(--chop-border)] text-[var(--chop-text)] text-[11px] font-semibold hover:bg-[var(--chop-surface)] inline-flex items-center gap-1 disabled:opacity-50';

export const dangerButton =
  'py-1.5 px-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800/60 text-xs font-semibold hover:opacity-90 disabled:opacity-50';

export const errorBox =
  'p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs flex items-start gap-2';

export const successBox =
  'p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2';

export const noticeBox =
  'p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2';

export function chipClass(active: boolean): string {
  return `px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
    active
      ? 'bg-[#C45B3A] text-white border-[#C45B3A]'
      : 'bg-[var(--chop-bg)] text-[var(--chop-text-body)] border-[var(--chop-border)] hover:border-[#C45B3A]/40'
  }`;
}

export function segmentClass(active: boolean): string {
  return `py-2 px-3 rounded-xl text-xs font-semibold border transition-all disabled:opacity-40 ${
    active
      ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
      : 'bg-[var(--chop-card)] text-[var(--chop-text-body)] border-[var(--chop-border)]'
  }`;
}
