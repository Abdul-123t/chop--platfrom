import React from 'react';
import { FOOD_CATEGORIES } from '../../lib/constants';
import type { MainCategorySlug } from '../../types';
import { chipClass } from '../common/styles';

export const PreferenceChips: React.FC<{ selected: MainCategorySlug[]; onToggle: (slug: MainCategorySlug) => void; disabled?: boolean }> = ({
  selected,
  onToggle,
  disabled,
}) => (
  <div className="flex flex-wrap gap-1.5">
    {FOOD_CATEGORIES.filter((category) => category.isActive).map((category) => {
      const active = selected.includes(category.slug);
      return (
        <button key={category.id} type="button" disabled={disabled} aria-pressed={active} onClick={() => onToggle(category.slug)} className={chipClass(active)}>
          {category.name}
        </button>
      );
    })}
  </div>
);
