import React from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatNaira } from '../../lib/constants';
import type { CartItem } from '../../types';
import { DishImage } from '../common/DishImage';

interface Props {
  item: CartItem;
  onRemove: () => void;
  onQuantity: (delta: number) => void;
}

export const CartLineItem: React.FC<Props> = ({ item, onRemove, onQuantity }) => (
  <div className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0">
          <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} variant="thumb" />
        </div>
        <div className="min-w-0">
          <h4 className="font-display font-bold text-sm text-[var(--chop-text)] truncate">{item.name}</h4>
          <span className="text-xs font-semibold text-[var(--chop-accent)] tabular-nums">{formatNaira(item.unitPrice)}</span>
        </div>
      </div>
      <button type="button" onClick={onRemove} className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-lg text-[var(--chop-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]" aria-label={`Remove ${item.name}`}>
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
    {item.selectedOptions.length > 0 && (
      <div className="text-[11px] text-[var(--chop-muted)] bg-[var(--chop-bg)] p-2 rounded-lg space-y-0.5">
        {item.selectedOptions.map((option) => (
          <div key={`${option.optionId}-${option.choiceId}`} className="flex justify-between gap-2">
            <span>
              {option.optionName}: {option.choiceName}
            </span>
            {option.priceDelta > 0 && <span>+{formatNaira(option.priceDelta)}</span>}
          </div>
        ))}
      </div>
    )}
    {item.specialInstructions && <p className="text-[11px] italic text-[var(--chop-muted)]">Note: “{item.specialInstructions}”</p>}
    <div className="flex items-center justify-between pt-2 border-t border-[var(--chop-border)]">
      <div className="flex items-center gap-1.5 bg-[var(--chop-surface)] rounded-lg p-1">
        <button type="button" aria-label={`Decrease quantity for ${item.name}`} onClick={() => onQuantity(-1)} className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded bg-[var(--chop-card)] text-[var(--chop-text)] hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]">
          <Minus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
        </button>
        <span className="text-xs font-bold px-2 text-[var(--chop-text)] tabular-nums">{item.quantity}</span>
        <button type="button" aria-label={`Increase quantity for ${item.name}`} onClick={() => onQuantity(1)} className="w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded bg-[var(--chop-card)] text-[var(--chop-text)] hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]">
          <Plus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
        </button>
      </div>
      <span className="font-display font-bold text-sm text-[var(--chop-text)] tabular-nums">{formatNaira(item.itemTotal)}</span>
    </div>
  </div>
);
