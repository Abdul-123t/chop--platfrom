import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { usePwa } from '../../lib/pwa';

export const PwaUpdateBanner: React.FC = () => {
  const {
    updateAvailable,
    isSafeToShowUpdate,
    applyUpdate,
    dismissUpdateBanner,
  } = usePwa();

  if (!updateAvailable || !isSafeToShowUpdate) {
    return null;
  }

  return (
    <div
      className="fixed inset-x-0 bottom-24 md:bottom-6 z-50 px-3 flex justify-center pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-[#141414] text-[#F7F6F2] border border-white/15 shadow-2xl px-4 py-3.5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-white leading-snug">
            A fresh CHOP experience is ready.
          </p>
          <p className="text-xs text-[#F7F6F2]/75 mt-0.5 leading-snug">
            Update CHOP to enjoy the latest improvements.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={applyUpdate}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#C45B3A] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#b55233] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Update</span>
          </button>
          <button
            type="button"
            onClick={dismissUpdateBanner}
            aria-label="Later"
            className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
