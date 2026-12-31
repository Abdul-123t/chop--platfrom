import React from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { formatNaira } from '../../lib/constants';
import { getCategoryBySlug } from '../../lib/taxonomy';
import type { MenuItem } from '../../types';
import { DishImage } from '../common/DishImage';

interface Props {
  item: MenuItem;
  canOrder: boolean;
  saved: boolean;
  onToggleSaved: () => void;
  onOrder: () => void;
}

export const MenuItemCard: React.FC<Props> = ({ item, canOrder, saved, onToggleSaved, onOrder }) => (
  <div className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col justify-between hover:border-[#C45B3A]/40 hover:shadow-sm transition-all duration-200">
    <div>
      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden mb-3 bg-[var(--chop-surface)] relative">
        <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} label={item.name} subtitle="" variant="card" />
        <button
          type="button"
          onClick={onToggleSaved}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.name} from saved dishes` : `Save ${item.name}`}
          className={`absolute top-2 right-2 w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] ${
            saved
              ? 'bg-[var(--chop-accent)] text-white border-[var(--chop-accent)]'
              : 'bg-[var(--chop-card)]/90 text-[var(--chop-text)] border-[var(--chop-border)] hover:bg-[var(--chop-card)]'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
        </button>
      </div>
      <div className="flex items-start justify-between gap-2.5">
        <h4 className="font-display font-bold text-sm text-[var(--chop-text)] leading-snug">{item.name}</h4>
        <span className="font-display font-bold text-sm text-[#C45B3A] tabular-nums shrink-0">{formatNaira(item.price)}</span>
      </div>
      {item.description && <p className="text-xs text-[var(--chop-muted)] mt-1.5 line-clamp-2 leading-relaxed">{item.description}</p>}
    </div>
    <div className="pt-3 mt-3 border-t border-[var(--chop-border)] flex items-center justify-between gap-2">
      <span className="text-[11px] text-[var(--chop-muted)] truncate">
        {getCategoryBySlug(item.categorySlug)?.name || item.foodType || 'Dish'}
        {item.servingInfo ? ` · ${item.servingInfo}` : ` · ~${item.preparationMinutes} mins`}
        {item.options.length > 0 ? ' · Options' : ''}
      </span>
      <button
        type="button"
        disabled={!canOrder || !item.isAvailable}
        onClick={onOrder}
        className="min-h-[44px] sm:min-h-[36px] py-1.5 px-4 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 flex items-center gap-1 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--chop-card)]"
      >
        <span>{!item.isAvailable ? 'Sold Out' : !canOrder ? 'Unavailable' : 'Add'}</span>
        {canOrder && item.isAvailable && <Plus className="w-3.5 h-3.5" />}
      </button>
    </div>
  </div>
);
