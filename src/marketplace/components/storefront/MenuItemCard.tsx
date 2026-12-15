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
  <div className="p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex flex-col justify-between hover:border-[var(--chop-text)]/30 transition-all">
    <div>
      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden mb-2.5 bg-[var(--chop-surface)] relative">
        <DishImage src={item.imageUrl} alt={item.imageAlt || item.name} label={item.name} subtitle="" variant="card" />
        <button
          type="button"
          onClick={onToggleSaved}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${item.name} from saved dishes` : `Save ${item.name}`}
          className={`absolute top-2 right-2 p-1.5 rounded-full border transition-colors ${
            saved
              ? 'bg-[var(--chop-accent)] text-white border-[var(--chop-accent)]'
              : 'bg-[var(--chop-card)]/90 text-[var(--chop-text)] border-[var(--chop-border)] hover:bg-[var(--chop-card)]'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
        </button>
      </div>
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-display font-bold text-sm text-[var(--chop-text)]">{item.name}</h4>
        <span className="font-display font-bold text-xs text-[var(--chop-accent)] shrink-0">{formatNaira(item.price)}</span>
      </div>
      {item.description && <p className="text-xs text-[var(--chop-muted)] mt-1 line-clamp-2">{item.description}</p>}
    </div>
    <div className="pt-2.5 mt-2.5 border-t border-[var(--chop-border)] flex items-center justify-between gap-2">
      <span className="text-[10px] text-[var(--chop-muted)] truncate">
        {getCategoryBySlug(item.categorySlug)?.name || item.foodType || 'Dish'}
        {item.servingInfo ? ` · ${item.servingInfo}` : ` · ~${item.preparationMinutes} mins`}
        {item.options.length > 0 ? ' · Options' : ''}
      </span>
      <button
        type="button"
        disabled={!canOrder || !item.isAvailable}
        onClick={onOrder}
        className="py-1.5 px-3 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 disabled:opacity-40 flex items-center gap-1 shrink-0"
      >
        <span>{!item.isAvailable ? 'Sold Out' : !canOrder ? 'Unavailable' : 'Order'}</span>
        {canOrder && item.isAvailable && <Plus className="w-3 h-3" />}
      </button>
    </div>
  </div>
);
