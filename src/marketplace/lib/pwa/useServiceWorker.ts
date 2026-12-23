import { useCallback, useEffect, useRef, useState } from 'react';

export function useServiceWorker() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const applyingRef = useRef(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
    let cancelled = false;

    const onControllerChange = () => {
      if (!applyingRef.current) return;
      applyingRef.current = false;
      window.location.reload();
    };

    const markWaiting = (worker: ServiceWorker) => {
      if (cancelled || !navigator.serviceWorker.controller) return;
      setWaitingWorker(worker);
      setDismissed(false);
    };

    const register = async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
        if (cancelled) return;
        if (reg.waiting) markWaiting(reg.waiting);
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed') markWaiting(worker);
          });
        });
      } catch {
        return;
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    if (document.readyState === 'complete') void register();
    else window.addEventListener('load', () => void register(), { once: true });

    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  const applyUpdate = useCallback(() => {
    if (!waitingWorker) return;
    applyingRef.current = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  }, [waitingWorker]);

  const dismissUpdate = useCallback(() => setDismissed(true), []);

  return { updateAvailable: Boolean(waitingWorker) && !dismissed, applyUpdate, dismissUpdate };
}
