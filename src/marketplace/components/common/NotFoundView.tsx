import React from 'react';
import { Compass, ChefHat, Bell, MapPinOff } from 'lucide-react';
import { useStore } from '../../lib/store';

export const NotFoundView: React.FC = () => {
  const { setActiveView } = useStore();
  const attemptedPath = typeof window !== 'undefined' ? window.location.pathname : '';

  return (
    <section className="min-h-[65vh] flex items-center justify-center px-4 py-16 bg-[var(--chop-bg)]">
      <div className="max-w-lg w-full bg-[var(--chop-card)] border border-[var(--chop-border)] rounded-3xl p-8 text-center space-y-5 shadow-2xs">
        <div className="w-14 h-14 rounded-2xl bg-[var(--chop-surface)] text-[#C45B3A] flex items-center justify-center mx-auto">
          <MapPinOff className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C45B3A] block">
            Page Not Found
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-[var(--chop-text)]">
            We couldn&apos;t find that page on CHOP.
          </h1>
          <p className="text-xs sm:text-sm text-[var(--chop-muted)] leading-relaxed">
            {attemptedPath && attemptedPath !== '/'
              ? `The address "${attemptedPath}" does not match an active CHOP route.`
              : 'That route is unavailable.'}{' '}
            Choose where you would like to go next.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setActiveView('marketplace')}
            className="w-full sm:w-auto py-3 px-5 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5"
          >
            <Compass className="w-4 h-4 text-[#C45B3A]" />
            <span>Explore Food</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('for-vendors')}
            className="w-full sm:w-auto py-3 px-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5"
          >
            <ChefHat className="w-4 h-4 text-[#C45B3A]" />
            <span>For Vendors</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('waitlist')}
            className="w-full sm:w-auto py-3 px-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[var(--chop-text)] text-xs font-semibold hover:opacity-90 inline-flex items-center justify-center gap-1.5"
          >
            <Bell className="w-4 h-4 text-[#C45B3A]" />
            <span>Waitlist</span>
          </button>
        </div>
      </div>
    </section>
  );
};
