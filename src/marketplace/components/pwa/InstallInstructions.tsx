import React from 'react';
import { CheckCircle2, Compass, Info, Laptop, PlusSquare, Share } from 'lucide-react';
import type { PwaPlatform } from '../../lib/pwa/platform';

const Step: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <li className="flex items-center gap-2.5">
    <span className="w-5 h-5 rounded-full bg-[var(--chop-surface)] border border-[var(--chop-border)] text-[11px] font-bold flex items-center justify-center shrink-0 text-[var(--chop-text)]">
      {n}
    </span>
    <span className="inline-flex items-center gap-1 flex-wrap">{children}</span>
  </li>
);

const BOX = 'mt-4 rounded-xl bg-[var(--chop-bg)] border border-[var(--chop-border)] p-3.5';

const IosSteps: React.FC<{ platform: PwaPlatform }> = ({ platform }) => (
  <div className={`${BOX} space-y-2.5`}>
    {platform === 'ios-other' && (
      <div className="flex items-start gap-2 rounded-lg bg-[var(--chop-surface)] px-3 py-2 text-xs text-[var(--chop-text)]">
        <Compass className="w-4 h-4 text-[#C45B3A] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          Open CHOP in <strong>Safari</strong> on your iPhone or iPad to add it to your Home Screen.
        </span>
      </div>
    )}
    <ol className="space-y-2 text-xs text-[var(--chop-text-body)]">
      <Step n={1}>
        Open CHOP in <strong>Safari</strong>.
      </Step>
      <Step n={2}>
        Tap the <Share className="w-3.5 h-3.5 text-[#C45B3A] inline" aria-hidden="true" /> <strong>Share</strong> icon in your browser bar.
      </Step>
      <Step n={3}>
        Select <PlusSquare className="w-3.5 h-3.5 text-[#C45B3A] inline" aria-hidden="true" /> <strong>Add to Home Screen</strong>.
      </Step>
      <Step n={4}>
        Tap <strong>Add</strong> to confirm <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 inline" aria-hidden="true" />.
      </Step>
    </ol>
  </div>
);

const MacSteps: React.FC = () => (
  <div className={`${BOX} space-y-2`}>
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
);

const BrowserMenuHint: React.FC<{ platform: PwaPlatform }> = ({ platform }) => (
  <div className={`${BOX} flex items-start gap-2.5 text-xs text-[var(--chop-text-body)] leading-relaxed`}>
    <Info className="w-4 h-4 text-[#C45B3A] shrink-0 mt-0.5" aria-hidden="true" />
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
);

export const InstallInstructions: React.FC<{ platform: PwaPlatform; canNativeInstall: boolean }> = ({ platform, canNativeInstall }) => {
  if (platform === 'ios-safari' || platform === 'ios-other') return <IosSteps platform={platform} />;
  if (platform === 'macos-safari') return <MacSteps />;
  if (!canNativeInstall) return <BrowserMenuHint platform={platform} />;
  return null;
};
