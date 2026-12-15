import type { ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: LucideIcon;
  label: string;
  danger?: boolean;
}

export function IconButton({ icon: Icon, label, danger, className = '', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-full text-[#574F45] dark:text-[#A89F92] transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
        danger ? 'hover:text-[#DC2626] hover:bg-[#DC2626]/10' : 'hover:text-[#E8772E] hover:bg-[#E8772E]/10'
      } ${className}`}
      {...props}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
    </button>
  );
}
