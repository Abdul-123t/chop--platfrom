import React from 'react';

interface MobileDockButtonProps {
  label: string;
  ariaLabel: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

export const MobileDockButton: React.FC<MobileDockButtonProps> = ({ label, ariaLabel, active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={active ? 'page' : undefined}
    aria-label={ariaLabel}
    className={`relative flex flex-col items-center justify-center gap-1 min-w-0 w-full h-[52px] rounded-[22px] px-1.5 py-1.5 transition-colors duration-150 select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
      active ? 'bg-[var(--chop-glass-active)] text-[#C45B3A]' : 'text-[var(--chop-muted)] hover:text-[var(--chop-text)]'
    }`}
  >
    <div className="relative">{children}</div>
    <span className="text-[10px] font-semibold leading-none tracking-tight truncate max-w-full">{label}</span>
  </button>
);
