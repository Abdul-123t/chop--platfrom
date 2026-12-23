function normalizePath(path: string): string {
  const trimmed = path.trim().replace(/\/+$/, '');
  if (!trimmed) return '/admin';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

const useDevProxy = import.meta.env.DEV && import.meta.env.VITE_DEV_PROXY === 'true';

export const API_BASE_URL = useDevProxy
  ? ''
  : (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');

export const ADMIN_PATH = normalizePath(import.meta.env.VITE_ADMIN_PATH ?? '/admin');

export const UNSUBSCRIBE_PATH = '/unsubscribe';

export const VENDOR_PATH = '/vendor';

export const WAITLIST_PATH = '/waitlist';


export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export const WAITLIST_ENDPOINT = apiUrl('/api/waitlist');
