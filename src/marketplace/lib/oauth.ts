import { apiUrl } from '../../services/api/env';

const INTENT_KEY = 'chop_oauth_intent_v1';

export interface OAuthIntent {
  openCart: boolean;
}

export function startGoogleSignIn(next: string, intent: OAuthIntent): void {
  try {
    window.sessionStorage.setItem(INTENT_KEY, JSON.stringify(intent));
  } catch {
    return window.location.assign(apiUrl(`/api/customer/oauth/google/start?next=${encodeURIComponent(next)}`));
  }
  window.location.assign(apiUrl(`/api/customer/oauth/google/start?next=${encodeURIComponent(next)}`));
}

export function consumeOAuthIntent(): OAuthIntent | null {
  try {
    const raw = window.sessionStorage.getItem(INTENT_KEY);
    window.sessionStorage.removeItem(INTENT_KEY);
    return raw ? (JSON.parse(raw) as OAuthIntent) : null;
  } catch {
    return null;
  }
}

export interface OAuthFragment {
  token: string;
  expiresAt: number;
  next: string;
  error: string;
}

export function readOAuthFragment(hash: string): OAuthFragment {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const next = params.get('next') ?? '/';
  return {
    token: params.get('token') ?? '',
    expiresAt: Number(params.get('expiresAt') ?? 0),
    next: next.startsWith('/') && !next.startsWith('//') ? next : '/',
    error: params.get('error') ?? '',
  };
}
