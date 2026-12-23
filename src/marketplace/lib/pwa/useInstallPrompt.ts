import { useCallback, useEffect, useState } from 'react';
import { currentPlatform, detectIsStandalone, type PwaPlatform } from './platform';
import { persistDismissCooldown } from './installCooldown';

interface BeforeInstallPromptEvent extends Event {
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

const NO_PROMPT_MESSAGE =
  'Your browser did not provide an automatic install prompt. Use your browser menu ("Install app" or "Add to Home Screen") to keep CHOP on this device.';
const PROMPT_FAILED_MESSAGE =
  'Unable to open the browser install prompt right now. You can also install CHOP from your browser menu.';

export function useInstallPrompt() {
  const [platform] = useState<PwaPlatform>(currentPlatform);
  const [isStandalone, setIsStandalone] = useState(detectIsStandalone);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const mql = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayChange = () => setIsStandalone(detectIsStandalone());
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsOpen(false);
      setIsStandalone(true);
      setFeedback(null);
    };
    mql?.addEventListener?.('change', onDisplayChange);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      mql?.removeEventListener?.('change', onDisplayChange);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const open = useCallback(() => {
    setFeedback(null);
    setIsOpen(true);
  }, []);

  const dismiss = useCallback(() => {
    persistDismissCooldown();
    setIsOpen(false);
    setFeedback(null);
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) {
      setFeedback(NO_PROMPT_MESSAGE);
      return;
    }
    setIsInstalling(true);
    setFeedback(null);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') setDeferredPrompt(null);
      else persistDismissCooldown();
      setIsOpen(false);
    } catch {
      setFeedback(PROMPT_FAILED_MESSAGE);
    } finally {
      setIsInstalling(false);
    }
  }, [deferredPrompt]);

  return {
    platform,
    isStandalone,
    canNativeInstall: Boolean(deferredPrompt),
    isOpen,
    isInstalling,
    feedback,
    open,
    dismiss,
    install,
  };
}
