const DISMISS_STORAGE_KEY = 'chop_pwa_dismissed_until_v1';
const DISMISS_COOLDOWN_MS = 21 * 24 * 60 * 60 * 1000;

export function readDismissedUntil(): number {
  try {
    const parsed = Number(window.localStorage.getItem(DISMISS_STORAGE_KEY));
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
}

export function persistDismissCooldown(): void {
  try {
    window.localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now() + DISMISS_COOLDOWN_MS));
  } catch {
    return;
  }
}
