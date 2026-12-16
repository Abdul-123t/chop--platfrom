import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useStore } from './store';

export type PwaPlatform =
  | 'ios-safari'
  | 'ios-other'
  | 'macos-safari'
  | 'chromium-android'
  | 'chromium-desktop'
  | 'samsung-android'
  | 'firefox'
  | 'unsupported';

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

interface PwaContextValue {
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

const DISMISS_STORAGE_KEY = 'chop_pwa_dismissed_until_v1';
const DISMISS_COOLDOWN_MS = 21 * 24 * 60 * 60 * 1000; // 21 days
const MIN_BROWSE_MS = 18_000;

export function detectPwaPlatform(userAgent: string, maxTouchPoints = 0): PwaPlatform {
  const ua = userAgent.toLowerCase();

  const isIosDevice =
    /iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && maxTouchPoints > 1);

  if (isIosDevice) {
    const isThirdPartyIosBrowser =
      ua.includes('crios') ||
      ua.includes('fxios') ||
      ua.includes('edgios') ||
      ua.includes('opios') ||
      ua.includes('duckduckgo') ||
      ua.includes('ucbrowser');
    if (!isThirdPartyIosBrowser && ua.includes('safari')) {
      return 'ios-safari';
    }
    return 'ios-other';
  }

  if (ua.includes('android')) {
    if (ua.includes('samsungbrowser')) return 'samsung-android';
    if (ua.includes('firefox') || ua.includes('fxios')) return 'firefox';
    if (
      ua.includes('chrome') ||
      ua.includes('chromium') ||
      ua.includes('edga') ||
      ua.includes('opr/')
    ) {
      return 'chromium-android';
    }
    return 'unsupported';
  }

  if (ua.includes('firefox')) {
    return 'firefox';
  }

  if (
    ua.includes('safari') &&
    ua.includes('macintosh') &&
    !ua.includes('chrome') &&
    !ua.includes('chromium') &&
    !ua.includes('edg/') &&
    !ua.includes('opr/')
  ) {
    return 'macos-safari';
  }

  if (
    ua.includes('chrome') ||
    ua.includes('chromium') ||
    ua.includes('edg/') ||
    ua.includes('opr/')
  ) {
    return 'chromium-desktop';
  }

  return 'unsupported';
}

export function detectIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneQuery = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const overlayQuery = window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches;
  const nav = window.navigator as (Navigator & { standalone?: boolean }) | undefined;
  const iosStandalone = Boolean(nav?.standalone);
  return Boolean(standaloneQuery || overlayQuery || iosStandalone);
}

export function isPwaInstallSupported(
  platform: PwaPlatform,
  canNativeInstall: boolean,
  isStandalone: boolean
): boolean {
  if (isStandalone) return false;
  if (canNativeInstall) return true;
  return (
    platform === 'ios-safari' ||
    platform === 'ios-other' ||
    platform === 'macos-safari'
  );
}

function readDismissedUntil(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

function persistDismissCooldown(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      DISMISS_STORAGE_KEY,
      String(Date.now() + DISMISS_COOLDOWN_MS)
    );
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

const defaultPwaContext: PwaContextValue = {
  platform: 'unsupported',
  isStandalone: false,
  canNativeInstall: false,
  isInstallPromptOpen: false,
  isInstalling: false,
  installFeedback: null,
  updateAvailable: false,
  isSafeToShowUpdate: true,
  shouldShowInstallEntryPoint: false,
  openInstallPrompt: () => { },
  dismissInstallPrompt: () => { },
  triggerNativeInstall: async () => { },
  applyUpdate: () => { },
  dismissUpdateBanner: () => { },
};

const PwaContext = createContext<PwaContextValue>(defaultPwaContext);

export const PwaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    hasSeenIntro,
    activeView,
    isAuthModalOpen,
    isCartDrawerOpen,
    isOrderTrackerOpen,
    isAccountModalOpen,
    isHowItWorksOpen,
    selectedVendorStorefront,
    searchQuery,
    selectedCategory,
    orders,
  } = useStore();

  const [platform, setPlatform] = useState<PwaPlatform>(() =>
    typeof window !== 'undefined' && window.navigator
      ? detectPwaPlatform(window.navigator.userAgent || '', window.navigator.maxTouchPoints || 0)
      : 'unsupported'
  );
  const [isStandalone, setIsStandalone] = useState<boolean>(() => detectIsStandalone());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallPromptOpen, setIsInstallPromptOpen] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [isUpdateBannerDismissed, setIsUpdateBannerDismissed] = useState(false);
  const [hasBrowseTimeElapsed, setHasBrowseTimeElapsed] = useState(false);
  const [engagementScore, setEngagementScore] = useState(0);

  const hasAutoPromptedRef = useRef(false);
  const prevCategoryRef = useRef<string | null>(selectedCategory);
  const prevVendorIdRef = useRef<string | null>(selectedVendorStorefront?.id || null);
  const prevOrdersCountRef = useRef<number>(orders.length);
  const scoredSearchRef = useRef(false);
  const isUserApplyingUpdateRef = useRef(false);

  // Sync standalone display mode changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.navigator) {
      setPlatform(
        detectPwaPlatform(window.navigator.userAgent || '', window.navigator.maxTouchPoints || 0)
      );
    }
    setIsStandalone(detectIsStandalone());

    const mql = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayChange = () => setIsStandalone(detectIsStandalone());
    if (mql?.addEventListener) {
      mql.addEventListener('change', handleDisplayChange);
      return () => mql.removeEventListener('change', handleDisplayChange);
    }
    return undefined;
  }, []);

  // Capture browser install events (Chromium Android / Desktop / Samsung Internet)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstallPromptOpen(false);
      setIsStandalone(true);
      setInstallFeedback(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Register CHOP Service Worker cleanly in production & detect safe updates
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;
    if (!import.meta.env.PROD) return;

    let registrationRef: ServiceWorkerRegistration | null = null;
    let cancelled = false;

    const handleControllerChange = () => {
      if (isUserApplyingUpdateRef.current) {
        isUserApplyingUpdateRef.current = false;
        window.location.reload();
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    const registerSw = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        if (cancelled) return;
        registrationRef = reg;

        if (reg.waiting && navigator.serviceWorker.controller) {
          setWaitingWorker(reg.waiting);
          setIsUpdateBannerDismissed(false);
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setWaitingWorker(newWorker);
              setIsUpdateBannerDismissed(false);
            }
          });
        });
      } catch {
        // Non-fatal: app keeps working cleanly over network
      }
    };

    if (document.readyState === 'complete') {
      void registerSw();
    } else {
      window.addEventListener('load', () => {
        void registerSw();
      }, { once: true });
    }

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      if (registrationRef) {
        registrationRef = null;
      }
    };
  }, []);

  // Track engagement timing only after welcome intro finishes
  useEffect(() => {
    if (!hasSeenIntro || isStandalone) return;
    const timer = window.setTimeout(() => {
      setHasBrowseTimeElapsed(true);
    }, MIN_BROWSE_MS);
    return () => window.clearTimeout(timer);
  }, [hasSeenIntro, isStandalone]);

  // Increment engagement on meaningful marketplace actions
  useEffect(() => {
    if (selectedCategory && selectedCategory !== prevCategoryRef.current) {
      setEngagementScore((s) => s + 1);
    }
    prevCategoryRef.current = selectedCategory;
  }, [selectedCategory]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length >= 2 && !scoredSearchRef.current) {
      scoredSearchRef.current = true;
      setEngagementScore((s) => s + 1);
    } else if (trimmed.length === 0) {
      scoredSearchRef.current = false;
    }
  }, [searchQuery]);

  useEffect(() => {
    const vendorId = selectedVendorStorefront?.id || null;
    if (vendorId && vendorId !== prevVendorIdRef.current) {
      setEngagementScore((s) => s + 1);
    }
    prevVendorIdRef.current = vendorId;
  }, [selectedVendorStorefront]);

  // Detect completed order conversion during session
  useEffect(() => {
    if (orders.length > prevOrdersCountRef.current) {
      setEngagementScore((s) => s + 2);
    }
    prevOrdersCountRef.current = orders.length;
  }, [orders.length]);

  const isCriticalCustomerFlowOpen =
    isAuthModalOpen ||
    isCartDrawerOpen ||
    isOrderTrackerOpen ||
    isAccountModalOpen ||
    isHowItWorksOpen ||
    Boolean(selectedVendorStorefront);

  const isAutoEligiblePlatform =
    Boolean(deferredPrompt) ||
    platform === 'ios-safari' ||
    platform === 'ios-other' ||
    platform === 'macos-safari' ||
    platform === 'samsung-android';

  // Smart invitation trigger: never on first load, never mid-checkout/auth/tracking/intro
  useEffect(() => {
    if (isStandalone) return;
    if (hasAutoPromptedRef.current) return;
    if (!hasSeenIntro) return;
    if (activeView !== 'marketplace') return;
    if (isCriticalCustomerFlowOpen) return;
    if (!hasBrowseTimeElapsed || engagementScore < 2) return;
    if (!isAutoEligiblePlatform) return;
    if (Date.now() < readDismissedUntil()) return;

    hasAutoPromptedRef.current = true;
    setInstallFeedback(null);
    setIsInstallPromptOpen(true);
  }, [
    isStandalone,
    hasSeenIntro,
    activeView,
    isCriticalCustomerFlowOpen,
    hasBrowseTimeElapsed,
    engagementScore,
    isAutoEligiblePlatform,
  ]);

  const openInstallPrompt = useCallback(() => {
    setInstallFeedback(null);
    setIsInstallPromptOpen(true);
  }, []);

  const dismissInstallPrompt = useCallback(() => {
    persistDismissCooldown();
    setIsInstallPromptOpen(false);
    setInstallFeedback(null);
  }, []);

  const triggerNativeInstall = useCallback(async () => {
    if (!deferredPrompt) {
      setInstallFeedback(
        'Your browser did not provide an automatic install prompt. Use your browser menu ("Install app" or "Add to Home Screen") to keep CHOP on this device.'
      );
      return;
    }

    setIsInstalling(true);
    setInstallFeedback(null);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
        setIsInstallPromptOpen(false);
      } else {
        persistDismissCooldown();
        setIsInstallPromptOpen(false);
      }
    } catch {
      setInstallFeedback(
        'Unable to open the browser install prompt right now. You can also install CHOP from your browser menu.'
      );
    } finally {
      setIsInstalling(false);
    }
  }, [deferredPrompt]);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) return;
    isUserApplyingUpdateRef.current = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  }, [waitingWorker]);

  const dismissUpdateBanner = useCallback(() => {
    setIsUpdateBannerDismissed(true);
  }, []);

  const isSafeToShowUpdate =
    hasSeenIntro &&
    !isAuthModalOpen &&
    !isCartDrawerOpen &&
    !isOrderTrackerOpen &&
    activeView !== 'vendor-workspace' &&
    activeView !== 'admin-control';

  const value = useMemo<PwaContextValue>(
    () => ({
      platform,
      isStandalone,
      canNativeInstall: Boolean(deferredPrompt),
      isInstallPromptOpen,
      isInstalling,
      installFeedback,
      updateAvailable: Boolean(waitingWorker) && !isUpdateBannerDismissed,
      isSafeToShowUpdate,
      shouldShowInstallEntryPoint: isPwaInstallSupported(
        platform,
        Boolean(deferredPrompt),
        isStandalone
      ),
      openInstallPrompt,
      dismissInstallPrompt,
      triggerNativeInstall,
      applyUpdate,
      dismissUpdateBanner,
    }),
    [
      platform,
      isStandalone,
      deferredPrompt,
      isInstallPromptOpen,
      isInstalling,
      installFeedback,
      waitingWorker,
      isUpdateBannerDismissed,
      isSafeToShowUpdate,
      openInstallPrompt,
      dismissInstallPrompt,
      triggerNativeInstall,
      applyUpdate,
      dismissUpdateBanner,
    ]
  );

  return React.createElement(PwaContext.Provider, { value }, children);
};

export function usePwa(): PwaContextValue {
  return useContext(PwaContext);
}
