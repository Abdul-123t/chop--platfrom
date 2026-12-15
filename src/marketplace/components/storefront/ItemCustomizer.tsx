import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { formatNaira } from '../../lib/constants';
import type { CartItem, MenuItem, SelectedOption, Vendor } from '../../types';
import { DishImage } from '../common/DishImage';
import { inputClass } from '../common/styles';
import { missingRequired, optionsTotal, toggleChoice } from './optionSelection';

interface Props {
  item: MenuItem;
  vendor: Vendor;
  onClose: () => void;
  onAdd: (item: CartItem) => void;
}

export const ItemCustomizer: React.FC<Props> = ({ item, vendor, onClose, onAdd }) => {
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<SelectedOption[]>([]);
  const [instructions, setInstructions] = useState('');
  const [showMissing, setShowMissing] = useState(false);
  const missing = missingRequired(item, selected);
  const unit = item.price + optionsTotal(selected);

  const add = () => {
    if (missing.length > 0) {
      setShowMissing(true);
      return;
    }
    onAdd({
      cartItemId: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      menuItemId: item.id,
      vendorId: vendor.id,
      vendorName: vendor.businessName,
      name: item.name,
      imageUrl: item.imageUrl,
      imageAlt: item.imageAlt || item.name,
      unitPrice: item.price,
      quantity,
      selectedOptions: selected,
      specialInstructions: instructions.trim() || undefined,
      itemTotal: unit * quantity,
    });
  };

  return (
    <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 animate-in fade-in duration-150">
      <div
        role="dialog"
        aria-label={`Customise ${item.name}`}
        className="bg-[var(--chop-card)] rounded-3xl p-5 max-w-md w-full border border-[var(--chop-border)] shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex justify-between items-start gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
              <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} variant="thumb" />
            </div>
            <div className="min-w-0">
              <h4 className="font-display text-lg font-bold text-[var(--chop-text)] truncate">{item.name}</h4>
              <p className="text-xs font-semibold text-[var(--chop-accent)]">
                Base: {formatNaira(item.price)}
                {item.servingInfo ? <span className="text-[var(--chop-muted)] font-normal"> · {item.servingInfo}</span> : null}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-full text-[var(--chop-muted)] hover:bg-[var(--chop-surface)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {item.description && <p className="text-xs text-[var(--chop-muted)]">{item.description}</p>}

        {item.options.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-[var(--chop-border)]">
            {item.options.map((option) => {
              const flagged = showMissing && missing.some((entry) => entry.id === option.id);
              return (
                <fieldset key={option.id} className="space-y-1.5">
                  <legend className="w-full flex items-center justify-between text-xs font-bold text-[var(--chop-text)]">
                    <span>{option.name}</span>
                    <span className={`text-[10px] font-semibold ${flagged ? 'text-red-600 dark:text-red-400' : 'text-[var(--chop-muted)]'}`}>
                      {option.isRequired ? 'Required' : 'Optional'}
                      {option.maxSelections > 1 ? ` · up to ${option.maxSelections}` : ''}
                    </span>
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {option.choices.map((choice) => {
                      const active = selected.some((entry) => entry.optionId === option.id && entry.choiceId === choice.id);
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelected((current) => toggleChoice(current, option, choice.id))}
                          className={`p-2 rounded-xl text-left text-xs border transition-all ${
                            active
                              ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
                              : `bg-[var(--chop-bg)] text-[var(--chop-text-body)] ${flagged ? 'border-red-300 dark:border-red-800' : 'border-[var(--chop-border)]'}`
                          }`}
                        >
                          <div className="font-semibold">{choice.name}</div>
                          {choice.priceDelta > 0 && <div className="text-[10px] opacity-80">+{formatNaira(choice.priceDelta)}</div>}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[var(--chop-text-body)] mb-1" htmlFor="chop-item-note">
            Special Kitchen Instructions
          </label>
          <input
            id="chop-item-note"
            maxLength={120}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Less pepper, separate stew…"
            className={inputClass}
          />
        </div>

        {showMissing && missing.length > 0 && (
          <p role="alert" className="text-[11px] font-semibold text-red-600 dark:text-red-400">
            Choose {missing.map((option) => option.name.toLowerCase()).join(' and ')} to continue.
          </p>
        )}

        <div className="pt-2 border-t border-[var(--chop-border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 bg-[var(--chop-surface)] p-1.5 rounded-xl">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-1 rounded bg-[var(--chop-card)] text-[var(--chop-text)]">
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold px-2 text-[var(--chop-text)]">{quantity}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(Math.min(50, quantity + 1))} className="p-1 rounded bg-[var(--chop-card)] text-[var(--chop-text)]">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={add}
            className="flex-1 py-3 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4 text-[var(--chop-accent)]" />
            <span>Add to Cart · {formatNaira(unit * quantity)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
