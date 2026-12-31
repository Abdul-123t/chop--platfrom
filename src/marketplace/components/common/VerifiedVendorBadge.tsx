import React, { useEffect, useRef, useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import type { Vendor } from '../../types';

export function isVendorChopVerified(vendor: Pick<Vendor, 'isVerified' | 'isActivated'>): boolean {
  return Boolean(vendor.isVerified && vendor.isActivated);
}

export interface VerifiedVendorBadgeProps {
  vendor: Pick<Vendor, 'isVerified' | 'isActivated'>;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<VerifiedVendorBadgeProps['size']>, string> = {
  xs: 'w-3.5 h-3.5',
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
};

export const VerifiedVendorBadge: React.FC<VerifiedVendorBadgeProps> = ({
  vendor,
  size = 'sm',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  if (!isVendorChopVerified(vendor)) return null;

  const handleToggle = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.stopPropagation();
    event.preventDefault();
    setOpen((current) => !current);
  };

  return (
    <span
      ref={rootRef}
      role="img"
      aria-label="CHOP Verified"
      title="CHOP Verified"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={handleToggle}
      className={`relative inline-flex items-center justify-center shrink-0 align-middle cursor-help ${className}`}
    >
      <BadgeCheck
        className={`${SIZE_CLASSES[size]} text-[#D6A32D] shrink-0`}
        strokeWidth={2.2}
        aria-hidden="true"
      />
      {open && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-40 whitespace-nowrap rounded-md bg-[#141414] text-white text-[10px] font-semibold px-2 py-0.5 shadow-md border border-white/10"
        >
          CHOP Verified
        </span>
      )}
    </span>
  );
};
