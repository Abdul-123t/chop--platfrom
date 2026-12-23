import { createContext, useContext } from 'react';
import type { PwaPlatform } from './platform';

export interface PwaContextValue {
  platform: PwaPlatform;
  isStandalone: boolean;
  canNativeInstall: boolean;
  isInstallPromptOpen: boolean;
  isInstalling: boolean;
  installFeedback: string | null;
  updateAvailable: boolean;
  isSafeToShowUpdate: boolean;
  shouldShowInstallEntryPoint: boolean;
  openInstallPrompt: () => void;
  dismissInstallPrompt: () => void;
  triggerNativeInstall: () => Promise<void>;
  applyUpdate: () => void;
  dismissUpdateBanner: () => void;
}

const noop = () => undefined;

export const PwaContext = createContext<PwaContextValue>({
  platform: 'unsupported',
  isStandalone: false,
  canNativeInstall: false,
  isInstallPromptOpen: false,
  isInstalling: false,
  installFeedback: null,
  updateAvailable: false,
  isSafeToShowUpdate: true,
  shouldShowInstallEntryPoint: false,
  openInstallPrompt: noop,
  dismissInstallPrompt: noop,
  triggerNativeInstall: async () => undefined,
  applyUpdate: noop,
  dismissUpdateBanner: noop,
});

export function usePwa(): PwaContextValue {
  return useContext(PwaContext);
}
