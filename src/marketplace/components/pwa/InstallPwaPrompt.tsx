import React, { useEffect } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { usePwa } from '../../lib/pwa/context';
import { isManualInstallPlatform } from '../../lib/pwa/platform';
import { InstallInstructions } from './InstallInstructions';

export const InstallPwaPrompt: React.FC = () => {
  const {
    platform,
    isStandalone,
    canNativeInstall,
    isInstallPromptOpen,
    isInstalling,
    installFeedback,
    dismissInstallPrompt,
    triggerNativeInstall,
  } = usePwa();

  useEffect(() => {
    if (!isInstallPromptOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissInstallPrompt();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isInstallPromptOpen, dismissInstallPrompt]);

  if (isStandalone || !isInstallPromptOpen) return null;

  const showNativeCta = canNativeInstall && !isManualInstallPlatform(platform);

  return (
    <div
      className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:right-6 sm:bottom-6 z-50 px-3 pb-24 sm:pb-0 sm:px-0 pointer-events-none flex justify-center sm:justify-end"
      role="dialog"
      aria-modal="false"
      aria-labelledby="chop-install-title"
      aria-describedby="chop-install-desc"
    >
      <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-2xl shadow-black/15 p-5 sm:p-6 transition-all duration-200">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <img src="/chop-mark.svg" alt="CHOP logo" width={44} height={44} className="w-11 h-11 rounded-xl shrink-0 shadow-xs" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C45B3A]">Good food, closer to you.</p>
              <h2 id="chop-install-title" className="font-display text-lg font-bold text-[var(--chop-text)] leading-tight mt-0.5">
                Take CHOP with you.
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissInstallPrompt}
            aria-label="Close installation invitation"
            className="p-2 -mr-1 -mt-1 rounded-full text-[var(--chop-muted)] hover:text-[var(--chop-text)] hover:bg-[var(--chop-surface)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p id="chop-install-desc" className="text-sm text-[var(--chop-text-body)] leading-relaxed mt-3.5">
          Your favourite food and kitchens in Ijebu Ode and Ijagun, always just a tap away.
        </p>

        <InstallInstructions platform={platform} canNativeInstall={canNativeInstall} />

        {installFeedback && <p className="mt-3 text-xs text-[var(--chop-muted)] leading-relaxed">{installFeedback}</p>}

        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center gap-2.5">
          <button
            type="button"
            onClick={dismissInstallPrompt}
            className="w-full sm:w-auto sm:flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--chop-border)] bg-[var(--chop-bg)] text-sm font-semibold text-[var(--chop-text-body)] hover:bg-[var(--chop-surface)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
          >
            Maybe later
          </button>
          {showNativeCta && (
            <button
              type="button"
              disabled={isInstalling}
              onClick={() => void triggerNativeInstall()}
              className="w-full sm:w-auto sm:flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
            >
              {isInstalling ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Preparing...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#C45B3A]" aria-hidden="true" />
                  <span>Install CHOP</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
