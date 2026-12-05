import React, { useEffect, useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

interface DishImageProps {
  src?: string;
  alt: string;
  label?: string;
  subtitle?: string;
  placeholderIcon?: React.ReactNode;
  variant?: 'editorial' | 'card' | 'thumb';
  className?: string;
}

/**
 * Renders a verified dish photograph when available and valid, or an intentional,
 * neutral CHOP placeholder when no accurate photo has been supplied yet.
 * Never displays a generic unrelated food photo as a fallback.
 */
export const DishImage: React.FC<DishImageProps> = ({
  src,
  alt,
  label,
  subtitle,
  placeholderIcon,
  variant = 'card',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showImage = Boolean(src && src.trim().length > 0 && !hasError);

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover object-center ${className}`}
      />
    );
  }

  if (variant === 'thumb') {
    return (
      <div
        role="img"
        aria-label={`${alt} — dish photo not provided`}
        className={`w-full h-full bg-[var(--chop-surface)] border border-[var(--chop-border)] flex flex-col items-center justify-center text-[var(--chop-muted)] ${className}`}
      >
        <UtensilsCrossed className="w-4 h-4 text-[#C45B3A]/80" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${alt} — authentic photography pending curation`}
      className={`w-full h-full bg-[var(--chop-surface)] border border-[var(--chop-border)]/80 flex flex-col items-center justify-center text-center p-4 select-none ${className}`}
    >
      <div className="w-10 h-10 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-center justify-center mb-2 shadow-2xs text-[#C45B3A]">
        {placeholderIcon || <UtensilsCrossed className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />}
      </div>
      {label && (
        <p className="font-display font-bold text-xs sm:text-sm text-[var(--chop-text)] line-clamp-1 max-w-[90%]">
          {label}
        </p>
      )}
      {subtitle !== '' && (
        <p className="text-[10px] font-medium text-[var(--chop-muted)] mt-0.5 max-w-[90%] line-clamp-1">
          {subtitle ?? 'Authentic dish photo pending'}
        </p>
      )}
    </div>
  );
};
