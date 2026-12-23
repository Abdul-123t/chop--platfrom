import React from 'react';
import { FOOD_CATEGORIES, FOOD_DISCOVERY_SUGGESTIONS } from '../../lib/constants';
import type { HubEditorial } from './hubEditorial';

interface HubExploreProps {
  content: HubEditorial;
  onBrowse: (opts?: { categorySlug?: string; searchTerm?: string }) => void;
}

export const HubExplore: React.FC<HubExploreProps> = ({ content, onBrowse }) => (
  <div className="border-t border-[var(--chop-border)] pt-12 space-y-5">
    <div className="space-y-1.5 max-w-2xl">
      <h2 className="font-display text-2xl font-extrabold text-[var(--chop-text)]">{content.popularHighlightTitle}</h2>
      <p className="text-sm text-[var(--chop-muted)] leading-relaxed">{content.popularHighlightBody}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      {FOOD_CATEGORIES.filter((cat) => cat.isActive).map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => onBrowse({ categorySlug: cat.slug })}
          className="px-3.5 py-2 rounded-full bg-[var(--chop-card)] border border-[var(--chop-border)] text-xs font-semibold text-[var(--chop-text-body)] hover:border-[#C45B3A] transition-colors"
        >
          {cat.name}
        </button>
      ))}
    </div>
    <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--chop-muted)]">
      <span className="font-semibold text-[var(--chop-text)] mr-1">Popular searches:</span>
      {FOOD_DISCOVERY_SUGGESTIONS.slice(0, 8).map((sug) => (
        <button
          key={sug.id}
          type="button"
          onClick={() => onBrowse({ searchTerm: sug.query })}
          className="px-2.5 py-1 rounded-full bg-[var(--chop-surface)] hover:text-[var(--chop-text)] transition-colors"
        >
          {sug.label}
        </button>
      ))}
    </div>
  </div>
);
