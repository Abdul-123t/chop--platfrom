import { useEffect, useState } from 'react';
import type { PublicConfig } from '../types';
import { marketplaceApi } from './client';

const REFRESH_MS = 120_000;

export const DEFAULT_CONFIG: PublicConfig = {
  serviceFee: 0,
  payOnDelivery: true,
  onlinePayment: false,
  orderingPaused: false,
  announcement: '',
  supportWhatsapp: '',
  supportEmail: '',
  googleSignIn: false,
};

export function usePublicConfig() {
  const [config, setConfig] = useState<PublicConfig>(DEFAULT_CONFIG);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let controller = new AbortController();
    const load = () => {
      controller = new AbortController();
      marketplaceApi
        .config(controller.signal)
        .then((result) => {
          setConfig({ ...DEFAULT_CONFIG, ...result.config });
          setLoaded(true);
        })
        .catch(() => undefined);
    };
    load();
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  return { config, loaded };
}
