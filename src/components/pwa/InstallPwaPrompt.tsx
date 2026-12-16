import React, { useEffect } from 'react';
import {
  X,
  Download,
  Share,
  PlusSquare,
  CheckCircle2,
  Compass,
  Laptop,
  Info,
  Loader2,
} from 'lucide-react';
import { usePwa } from '../../lib/pwa';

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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissInstallPrompt();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInstallPromptOpen, dismissInstallPrompt]);

  if (isStandalone || !isInstallPromptOpen) {
    return null;
  }

  const isIos = platform === 'ios-safari' || platform === 'ios-other';
  const isMacSafari = platform === 'macos-safari';
  const showsNativeInstallCta = !isIos && !isMacSafari && canNativeInstall;

  return (
    <div
      className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:right-6 sm:bottom-6 z-50 px-3 pb-24 sm:pb-0 sm:px-0 pointer-events-none flex justify-center sm:justify-end"
      role="dialog"
      aria-modal="false"
      aria-labelledby="chop-install-title"
      aria-describedby="chop-install-desc"
    >
      <div className="pointer-events-auto w-full max-w-md rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] shadow-2xl shadow-black/15 p-5 sm:p-6 transition-all duration-200">
        {/* Top Brand Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/chop-mark.svg"
              alt="CHOP logo"
              width={44}
              height={44}
              className="w-11 h-11 rounded-xl shrink-0 shadow-xs"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C45B3A]">
                Good food, closer to you.
              </p>
              <h2
                id="chop-install-title"
                className="font-display text-lg font-bold text-[var(--chop-text)] leading-tight mt-0.5"
              >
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

        {/* Core Message */}
        <p
          id="chop-install-desc"
          className="text-sm text-[var(--chop-text-body)] leading-relaxed mt-3.5"
        >
          Your favourite food and kitchens in Ijebu Ode and Ijagun, always just a tap away.
        </p>

        {/* Platform-Accurate Installation Experience */}
        {isIos && (
          <div className="mt-4 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] p-3.5 space-y-2.5">
            {platform === 'ios-other' && (
              <div className="flex items-start gap-2 rounded-lg bg-[var(--chop-surface)] px-3 py-2 text-xs text-[var(--chop-text)]">
                <Compass className="w-4 h-4 text-[#C45B3A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Open CHOP in <strong>Safari</strong> on your iPhone or iPad to add it to your Home Screen.
                </span>
              </div>
            )}
            <ol className="space-y-2 text-xs text-[var(--chop-text-body)]">
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[11px] font-bold flex items-center justify-center shrink-0 text-[var(--chop-text)]">
                  1
                </span>
                <span>Open CHOP in <strong>Safari</strong>.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[11px] font-bold flex items-center justify-center shrink-0 text-[var(--chop-text)]">
                  2
                </span>
                <span className="inline-flex items-center gap-1 flex-wrap">
                  Tap the <Share className="w-3.5 h-3.5 text-[#C45B3A] inline" aria-hidden="true" /> <strong>Share</strong> icon in your browser bar.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[11px] font-bold flex items-center justify-center shrink-0 text-[var(--chop-text)]">
                  3
                </span>
                <span className="inline-flex items-center gap-1 flex-wrap">
                  Select <PlusSquare className="w-3.5 h-3.5 text-[#C45B3A] inline" aria-hidden="true" /> <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[11px] font-bold flex items-center justify-center shrink-0 text-[var(--chop-text)]">
                  4
                </span>
                <span className="inline-flex items-center gap-1 flex-wrap">
                  Tap <strong>Add</strong> to confirm <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" aria-hidden="true" />.
                </span>
              </li>
            </ol>
          </div>
        )}

        {isMacSafari && (
          <div className="mt-4 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--chop-text)]">
              <Laptop className="w-4 h-4 text-[#C45B3A] shrink-0" aria-hidden="true" />
              <span>Add CHOP to your Mac Dock</span>
            </div>
            <ol className="space-y-1.5 text-xs text-[var(--chop-text-body)]">
              <li>1. In Safari&apos;s top menu bar, click <strong>File</strong>.</li>
              <li>2. Choose <strong>Add to Dock...</strong></li>
              <li>3. Click <strong>Add</strong> to keep CHOP in its own window.</li>
            </ol>
          </div>
        )}

        {!isIos && !isMacSafari && !canNativeInstall && (
          <div className="mt-4 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--chop-text-body)] leading-relaxed">
            <Info className="w-4 h-4 text-[#C45B3A] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              {platform === 'firefox' || platform === 'unsupported' ? (
                <span>
                  Direct one-tap installation isn&apos;t supported by this browser. You can keep using CHOP right here on the web, or open CHOP in Chrome, Edge, or Safari to install it as an app.
                </span>
              ) : (
                <span>
                  Look for the <strong>Install</strong> icon in your browser&apos;s address bar or open your browser menu and select <strong>Install CHOP</strong> or <strong>Add to Home screen</strong>.
                </span>
              )}
            </div>
          </div>
        )}

        {installFeedback && (
          <p className="mt-3 text-xs text-[var(--chop-muted)] leading-relaxed">
            {installFeedback}
          </p>
        )}

        {/* Actions */}
        <div className="mt-5 flex flex-col-reverse sm:flex-row sm:items-center gap-2.5">
          <button
            type="button"
            onClick={dismissInstallPrompt}
            className="w-full sm:w-auto sm:flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-[var(--chop-border)] bg-[var(--chop-bg)] text-sm font-semibold text-[var(--chop-text-body)] hover:bg-[var(--chop-surface)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C45B3A]"
          >
            Maybe later
          </button>

          {showsNativeInstallCta && (
            <button
              type="button"
              disabled={isInstalling}
              onClick={triggerNativeInstall}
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
