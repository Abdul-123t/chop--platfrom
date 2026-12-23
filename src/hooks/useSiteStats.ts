import { useEffect, useState } from 'react';
import { apiUrl } from '../services/api/env';
import { whatsappLink } from '../utils/whatsapp';

interface SiteStats {
  waitlistTotal: number | null;
  whatsappHref: string | null;
}

let pending: Promise<SiteStats> | null = null;

async function readJson(path: string): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(apiUrl(path));
    return response.ok ? ((await response.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function load(): Promise<SiteStats> {
  pending ??= Promise.all([readJson('/api/waitlist'), readJson('/api/config')]).then(([count, config]) => {
    const total = typeof count?.total === 'number' ? count.total : null;
    const support = (config?.config as { supportWhatsapp?: string } | undefined)?.supportWhatsapp ?? '';
    return { waitlistTotal: total, whatsappHref: support ? whatsappLink(support, 'Hi CHOP') : null };
  });
  return pending;
}

export function useSiteStats(): SiteStats {
  const [stats, setStats] = useState<SiteStats>({ waitlistTotal: null, whatsappHref: null });
  useEffect(() => {
    let active = true;
    void load().then((value) => {
      if (active) setStats(value);
    });
    return () => {
      active = false;
    };
  }, []);
  return stats;
}
