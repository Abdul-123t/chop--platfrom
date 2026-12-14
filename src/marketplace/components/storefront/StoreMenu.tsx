import React, { useState } from 'react';
import { Search, ShoppingBag, X } from 'lucide-react';
import { getVendorMenuCategories } from '../../lib/taxonomy';
import type { MenuItem, Vendor } from '../../types';
import { StatePanel } from '../common/StatePanel';
import { MenuItemCard } from './MenuItemCard';

interface Props {
  vendor: Vendor;
  menu: MenuItem[];
  canOrder: boolean;
  savedIds: string[];
  onToggleSaved: (itemId: string) => void;
  onOrder: (item: MenuItem) => void;
}

function pillClass(active: boolean): string {
  return `px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
    active
      ? 'bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] border-[var(--chop-btn-primary-bg)]'
      : 'bg-[var(--chop-card)] text-[var(--chop-text)] border-[var(--chop-border)] hover:bg-[var(--chop-surface)]'
  }`;
}

export const StoreMenu: React.FC<Props> = ({ vendor, menu, canOrder, savedIds, onToggleSaved, onOrder }) => {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const categories = getVendorMenuCategories(vendor.id, menu);
  const term = query.trim().toLowerCase();
  const shown = menu.filter((item) => {
    if (category && item.categorySlug !== category) return false;
    if (!term) return true;
    return `${item.name} ${item.description} ${item.foodType ?? ''}`.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-display font-bold text-base text-[var(--chop-text)]">Menu</h3>
          <span className="text-xs text-[var(--chop-muted)]">
            ({shown.length} item{shown.length !== 1 ? 's' : ''})
          </span>
        </div>
        {menu.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[var(--chop-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search this kitchen's menu…"
              aria-label="Search this kitchen's menu"
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs text-[var(--chop-text-body)] placeholder-[var(--chop-muted)] focus:outline-none focus:border-[#C45B3A]"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear menu search" className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--chop-muted)]">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setCategory(null)} className={pillClass(category === null)}>
            All Items
          </button>
          {categories.map((entry) => (
            <button key={entry.id} type="button" onClick={() => setCategory(entry.slug)} className={pillClass(category === entry.slug)}>
              {entry.name}
            </button>
          ))}
        </div>
      )}

      {menu.length === 0 ? (
        <StatePanel icon={ShoppingBag} title="No dishes yet" text={`${vendor.businessName} has not published a menu yet. Check back soon.`} compact />
      ) : shown.length === 0 ? (
        <StatePanel
          icon={Search}
          title="No dishes match"
          text="Try another word or clear the filters."
          action={{ label: 'Clear filters', onClick: () => { setQuery(''); setCategory(null); } }}
          compact
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {shown.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              canOrder={canOrder}
              saved={savedIds.includes(item.id)}
              onToggleSaved={() => onToggleSaved(item.id)}
              onOrder={() => onOrder(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
};
