import React from 'react';

export type ChopLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ChopLogoProps {
  size?: ChopLogoSize;
  alt?: string;
  decorative?: boolean;
  className?: string;
}

const SIZE_STYLES: Record<ChopLogoSize, { px: number; classes: string }> = {
  xs: { px: 28, classes: 'w-7 h-7 rounded-lg' },
  sm: { px: 32, classes: 'w-8 h-8 rounded-xl' },
  md: { px: 36, classes: 'w-9 h-9 rounded-xl' },
  lg: { px: 44, classes: 'w-11 h-11 rounded-xl' },
  xl: { px: 96, classes: 'w-20 h-20 sm:w-24 sm:h-24 rounded-3xl' },
};

export const ChopLogo: React.FC<ChopLogoProps> = ({
  size = 'sm',
  alt = 'CHOP official logo',
  decorative = false,
  className = '',
}) => {
  const { px, classes } = SIZE_STYLES[size];

  return (
    <img
      src="/chop-logo.png"
      alt={decorative ? '' : alt}
      width={px}
      height={px}
      aria-hidden={decorative ? true : undefined}
      decoding="async"
      className={`object-cover shrink-0 border border-black/10 dark:border-white/10 shadow-xs ${classes} ${className}`}
    />
  );
};
