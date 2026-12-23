import React, { useMemo } from 'react';
import { PwaContext, type PwaContextValue } from './context';
import { isManualInstallPlatform, isPwaInstallSupported } from './platform';
import { useInstallInvitation } from './useInstallInvitation';
import { useInstallPrompt } from './useInstallPrompt';
import { useServiceWorker } from './useServiceWorker';

export const PwaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { platform, isStandalone, canNativeInstall, isOpen, isInstalling, feedback, open, dismiss, install } = useInstallPrompt();
  const { updateAvailable, applyUpdate, dismissUpdate } = useServiceWorker();
  const { isSafeToShowUpdate } = useInstallInvitation({
    isStandalone,
    isEligiblePlatform: canNativeInstall || isManualInstallPlatform(platform) || platform === 'samsung-android',
    open,
  });

  const value = useMemo<PwaContextValue>(
    () => ({
      platform,
      isStandalone,
      canNativeInstall,
      isInstallPromptOpen: isOpen,
      isInstalling,
      installFeedback: feedback,
      updateAvailable,
      isSafeToShowUpdate,
      shouldShowInstallEntryPoint: isPwaInstallSupported(platform, canNativeInstall, isStandalone),
      openInstallPrompt: open,
      dismissInstallPrompt: dismiss,
      triggerNativeInstall: install,
      applyUpdate,
      dismissUpdateBanner: dismissUpdate,
    }),
    [platform, isStandalone, canNativeInstall, isOpen, isInstalling, feedback, updateAvailable, isSafeToShowUpdate, open, dismiss, install, applyUpdate, dismissUpdate]
  );

  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
};
