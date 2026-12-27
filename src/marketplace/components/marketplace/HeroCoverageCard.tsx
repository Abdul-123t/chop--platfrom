import React from 'react';
import { CheckCircle2, Compass, MapPin } from 'lucide-react';
import { useStore } from '../../lib/store';
import type { LocationArea } from '../../types';

const HUB_LINK = 'font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] underline decoration-[var(--chop-border)] underline-offset-2';

export const HeroCoverageCard: React.FC<{ onExplore: () => void }> = ({ onExplore }) => {
  const { approvedVendors, setSelectedLocation, setActiveView } = useStore();

  const openHub = (hub: LocationArea) => (e: React.MouseEvent) => {
    e.preventDefault();
    setSelectedLocation(hub);
    setActiveView(hub);
  };

  const intro =
    approvedVendors.length > 0
      ? 'CHOP is a digital food marketplace connecting customers with approved restaurants and food businesses, starting in Ijebu Ode and Ijagun. More businesses join as they complete approval.'
      : 'CHOP is building a digital food marketplace connecting customers with restaurants and food businesses, starting in Ijebu Ode and Ijagun. Genuine menus appear here as businesses join and complete approval.';

  return (
    <div className="rounded-3xl bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-xs p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--chop-border)]">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#C45B3A] shrink-0" aria-hidden="true" />
          <span className="font-display font-bold text-xs uppercase tracking-wider text-[var(--chop-text)] truncate">
            Good food. Closer to you.
          </span>
        </div>
        <span className="text-[10px] font-semibold text-[var(--chop-muted)] bg-[var(--chop-bg)] px-2 py-0.5 rounded-full border border-[var(--chop-border)] shrink-0">
          Ijebu Ode &amp; Ijagun
        </span>
      </div>

      <div className="space-y-3">
        <p className="text-xs sm:text-sm text-[var(--chop-text-body)] leading-relaxed">{intro}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]/80 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C45B3A]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Verified Menus Only</span>
            </div>
            <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
              Every dish, price, and photo comes directly from approved local food businesses.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[var(--chop-bg)] border border-[var(--chop-border)]/80 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C45B3A]">
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Pickup &amp; Vendor Delivery</span>
            </div>
            <p className="text-[11px] text-[var(--chop-muted)] leading-snug">
              Order for direct pickup or vendor delivery within Ijebu Ode and Ijagun.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-[var(--chop-border)]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--chop-muted)]">
        <div className="flex flex-wrap items-center gap-2">
          <span>Areas:</span>
          <a href="/ijebu-ode" onClick={openHub('ijebu-ode')} className={HUB_LINK}>
            Ijebu Ode
          </a>
          <span>&bull;</span>
          <a href="/ijagun" onClick={openHub('ijagun')} className={HUB_LINK}>
            Ijagun (TASUED)
          </a>
        </div>
        <button type="button" onClick={onExplore} className="font-semibold text-[var(--chop-text)] hover:text-[#C45B3A] transition-colors">
          View Categories &rarr;
        </button>
      </div>
    </div>
  );
};
