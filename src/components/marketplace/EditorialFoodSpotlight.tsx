import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../../lib/store';

export const EditorialFoodSpotlight: React.FC = () => {
  const { openCategoriesBrowser } = useStore();

  return (
    <section
      id="chop-food-stories"
      className="py-12 sm:py-16 bg-[var(--chop-bg)] border-t border-[var(--chop-border)]/80"
      aria-label="CHOP Pre-Launch Food Marketplace"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-black text-[var(--chop-text)] tracking-tight">
          Good food, closer to you.
        </h2>
        <p className="text-sm sm:text-base text-[var(--chop-muted)] max-w-xl mx-auto leading-relaxed">
          We&rsquo;re bringing the food businesses of Ijebu Ode and Ijagun together on one marketplace. Genuine vendor menus will appear here as businesses join and complete approval.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => openCategoriesBrowser()}
            className="inline-flex items-center gap-2 py-2.5 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            <span>Explore Food Categories</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C45B3A]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
