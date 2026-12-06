/**
 * CHOP — Supabase & Backend Services Client
 * Lightweight, zero-dependency REST & Auth client for Supabase PostgreSQL.
 * Supports Email/Password Auth, Google OAuth redirect & callback handling,
 * Password Recovery, server-side username validation, and safe offline fallback.
 */

import { AuthProviderType, CustomerUser, LocationArea, MainCategorySlug, UserRole } from '../types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const REQUEST_TIMEOUT_MS = 12000;

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
    !SUPABASE_URL.includes('your-project-id') &&
    SUPABASE_ANON_KEY &&
    !SUPABASE_ANON_KEY.includes('your-anon-key')
);

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: CustomerUser;
}

export interface AuthCallbackOutcome {
  type: 'oauth_success' | 'recovery' | 'error' | 'none';
  session?: AuthSession;
  error?: string;
}

const STORAGE_KEYS = {
  AUTH_SESSION: 'chop_auth_session_v2',
  AUTH_USER: 'chop_auth_user_v2',
  REGISTERED_ACCOUNTS: 'chop_registered_accounts_v2',
  LEGACY_REGISTERED_ACCOUNTS: 'chop_registered_accounts_v1',
  AUTH_INTENDED_DEST: 'chop_auth_intended_destination_v1',
};

const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'chop',
  'chopijebu',
  'support',
  'help',
  'system',
  'root',
  'vendor',
  'moderator',
]);

export interface RegisteredAccount extends CustomerUser {
  passwordHash?: string;
  passwordSalt?: string;
}

// One-time cleanup: purge any legacy unhashed local credentials if present
try {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.LEGACY_REGISTERED_ACCOUNTS);
  }
} catch {
  // Ignore storage restrictions
}

function getStoredAccounts(): RegisteredAccount[] {
  try {
    if (localStorage.getItem(STORAGE_KEYS.LEGACY_REGISTERED_ACCOUNTS) !== null) {
      localStorage.removeItem(STORAGE_KEYS.LEGACY_REGISTERED_ACCOUNTS);
    }
    const raw = localStorage.getItem(STORAGE_KEYS.REGISTERED_ACCOUNTS);
    if (!raw) return [];
    const parsed: any[] = JSON.parse(raw);
    // Strip plaintext password field defensively if ever found
    return parsed.map(({ password: _dropped, ...safe }) => safe as RegisteredAccount);
  } catch {
    return [];
  }
}

function saveStoredAccount(account: RegisteredAccount) {
  try {
    const { password: _dropped, ...safeAccount } = account as any;
    const existing = getStoredAccounts().filter(
      (a) => a.id !== safeAccount.id && a.email.toLowerCase() !== safeAccount.email.toLowerCase()
    );
    localStorage.setItem(
      STORAGE_KEYS.REGISTERED_ACCOUNTS,
      JSON.stringify([...existing, safeAccount])
    );
  } catch (e) {
    console.warn('Failed to save user account', e);
  }
}

function generateSalt(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashSecret(secret: string, salt: string): Promise<string> {
  const payload = `${salt}:${secret}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const encoded = new TextEncoder().encode(payload);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback non-cryptographic mixing only if SubtleCrypto is unavailable in test runner
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb_${(h >>> 0).toString(16)}`;
}

export function isNetworkOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

// Generic PostgREST / GoTrue client helper with timeout & offline safety
async function supabaseFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  overrideAccessToken?: string
): Promise<{ data: T | null; error: Error | null }> {
  if (!isSupabaseConfigured) {
    return { data: null, error: new Error('Supabase is not configured yet. Operating in local mode.') };
  }
  if (isNetworkOffline()) {
    return {
      data: null,
      error: new Error('You appear to be offline. Check your mobile network or Wi-Fi connection and retry.'),
    };
  }

  const session = getStoredSession();
  const token = overrideAccessToken || session?.accessToken || SUPABASE_ANON_KEY;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

  try {
    const res = await fetch(`${SUPABASE_URL}${endpoint}`, {
      ...options,
      signal: controller?.signal,
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const msg =
        errBody.msg ||
        errBody.message ||
        errBody.error_description ||
        errBody.error ||
        `Request failed (${res.status})`;
      return { data: null, error: new Error(msg) };
    }

    const data = await res.json().catch(() => null);
    return { data, error: null };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      return {
        data: null,
        error: new Error('Connection timed out on slow internet. Please check your signal and try again.'),
      };
    }
    return {
      data: null,
      error: new Error('Network error while connecting to CHOP. Please check your connection and retry.'),
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

// Session helpers
export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
    if (!raw) return null;
    const session: AuthSession = JSON.parse(raw);
    if (session.expiresAt && Date.now() > session.expiresAt) {
      clearStoredSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setStoredSession(session: AuthSession) {
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH_SESSION, JSON.stringify(session));
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(session.user));
  } catch (e) {
    console.warn('Failed to store session', e);
  }
}

export function clearStoredSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  } catch (e) {
    console.warn('Failed to clear session', e);
  }
}

export function saveAuthIntendedDestination(dest: {
  view: string;
  openCart?: boolean;
  vendorId?: string;
}) {
  try {
    localStorage.setItem(STORAGE_KEYS.AUTH_INTENDED_DEST, JSON.stringify(dest));
  } catch {
    // Ignore storage failures
  }
}

export function consumeAuthIntendedDestination(): {
  view: string;
  openCart?: boolean;
  vendorId?: string;
} | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AUTH_INTENDED_DEST);
    if (!raw) return null;
    localStorage.removeItem(STORAGE_KEYS.AUTH_INTENDED_DEST);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ====================================================================
// CHOP USERNAME & PASSWORD VALIDATION HELPERS
// ====================================================================

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function validateUsernameFormat(raw: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return { valid: false, normalized, error: 'Please choose a CHOP username.' };
  }
  if (normalized.length < 3 || normalized.length > 20) {
    return {
      valid: false,
      normalized,
      error: 'Username must be between 3 and 20 characters.',
    };
  }
  if (!/^[a-z0-9_]+$/.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Use only lowercase letters, numbers, and underscores (_).',
    };
  }
  if (RESERVED_USERNAMES.has(normalized)) {
    return {
      valid: false,
      normalized,
      error: `@${normalized} is a reserved CHOP handle. Please choose another.`,
    };
  }
  return { valid: true, normalized };
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  hasMinLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
} {
  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  return {
    valid: hasMinLength && hasLetter && hasNumber,
    hasMinLength,
    hasLetter,
    hasNumber,
  };
}

export function suggestUsernameAlternatives(baseRaw: string, takenSet: Set<string>): string[] {
  const base = normalizeUsername(baseRaw).replace(/[^a-z0-9_]/g, '').slice(0, 14) || 'chopuser';
  const candidates = [
    `${base}_chop`,
    `${base}eats`,
    `${base}_ijebu`,
    `${base}24`,
    `${base}_ng`,
    `${base}${Math.floor(10 + Math.random() * 89)}`,
  ];

  const available: string[] = [];
  for (const cand of candidates) {
    const check = validateUsernameFormat(cand);
    if (check.valid && !takenSet.has(check.normalized) && !available.includes(check.normalized)) {
      available.push(check.normalized);
    }
    if (available.length >= 3) break;
  }
  return available;
}

function mapSupabaseUserToCustomer(
  supaUser: any,
  profileRow?: any,
  fallbackLocation: LocationArea = 'ijebu-ode'
): CustomerUser {
  const meta = supaUser?.user_metadata || {};
  const appMeta = supaUser?.app_metadata || {};
  const providersList: AuthProviderType[] = [];

  const rawProviders: string[] = Array.isArray(appMeta.providers)
    ? appMeta.providers
    : appMeta.provider
    ? [appMeta.provider]
    : [];
  if (rawProviders.includes('google')) providersList.push('google');
  if (rawProviders.includes('email') || providersList.length === 0) {
    if (rawProviders.includes('email')) providersList.push('email');
  }

  const displayName =
    profileRow?.display_name ||
    meta.display_name ||
    meta.full_name ||
    meta.name ||
    (supaUser?.email ? supaUser.email.split('@')[0] : 'CHOP Customer');

  const username = profileRow?.username || meta.username || undefined;
  const onboardingCompleted = Boolean(
    profileRow?.onboarding_completed ??
      meta.onboarding_completed ??
      (profileRow?.username ? true : false)
  );

  return {
    id: supaUser.id,
    fullName: displayName,
    displayName,
    username,
    email: (supaUser.email || '').toLowerCase(),
    emailVerified: Boolean(supaUser.email_confirmed_at || supaUser.confirmed_at || meta.email_verified),
    phone: profileRow?.phone || meta.phone || '',
    role: (profileRow?.role || meta.role || 'customer') as UserRole,
    preferredLocation: (profileRow?.preferred_location || meta.preferred_location || fallbackLocation) as LocationArea,
    foodPreferences: (profileRow?.food_preferences || meta.food_preferences || []) as MainCategorySlug[],
    authProviders:
      (profileRow?.auth_providers as AuthProviderType[]) ||
      (providersList.length > 0 ? providersList : ['email']),
    onboardingCompleted,
    createdAt: supaUser.created_at || new Date().toISOString(),
  };
}

// ====================================================================
// AUTHENTICATION API
// ====================================================================

export const authService = {
  async checkUsernameAvailability(
    rawUsername: string,
    excludeUserId?: string
  ): Promise<{ available: boolean; normalized: string; error?: string; suggestions: string[] }> {
    const check = validateUsernameFormat(rawUsername);
    const localTaken = new Set(
      getStoredAccounts()
        .filter((a) => a.id !== excludeUserId && a.username)
        .map((a) => normalizeUsername(a.username!))
    );

    if (!check.valid) {
      return {
        available: false,
        normalized: check.normalized,
        error: check.error,
        suggestions: check.normalized ? suggestUsernameAlternatives(check.normalized, localTaken) : [],
      };
    }

    if (isSupabaseConfigured) {
      const { data, error } = await supabaseFetch<boolean>('/rest/v1/rpc/check_username_available', {
        method: 'POST',
        body: JSON.stringify({ p_username: check.normalized }),
      });

      if (!error && typeof data === 'boolean') {
        if (!data) {
          localTaken.add(check.normalized);
          return {
            available: false,
            normalized: check.normalized,
            error: `@${check.normalized} is already taken.`,
            suggestions: suggestUsernameAlternatives(check.normalized, localTaken),
          };
        }
        return { available: true, normalized: check.normalized, suggestions: [] };
      }
    }

    const isTakenLocally = localTaken.has(check.normalized);
    if (isTakenLocally) {
      return {
        available: false,
        normalized: check.normalized,
        error: `@${check.normalized} is already taken.`,
        suggestions: suggestUsernameAlternatives(check.normalized, localTaken),
      };
    }

    return { available: true, normalized: check.normalized, suggestions: [] };
  },

  async startGoogleOAuth(intendedDest?: {
    view: string;
    openCart?: boolean;
    vendorId?: string;
  }): Promise<{ error?: string }> {
    if (isNetworkOffline()) {
      return { error: 'You appear to be offline. Connect to the internet to continue with Google.' };
    }
    if (!isSupabaseConfigured) {
      return {
        error:
          'Google sign-in requires Supabase OAuth configuration (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY with Google provider enabled). Please continue with Email for now.',
      };
    }

    if (intendedDest) {
      saveAuthIntendedDestination(intendedDest);
    }

    const redirectTo = `${window.location.origin}${window.location.pathname}${window.location.search}`;
    const authUrl = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(
      redirectTo
    )}`;
    window.location.assign(authUrl);
    return {};
  },

  async handleOAuthOrRecoveryCallback(
    fallbackLocation: LocationArea = 'ijebu-ode'
  ): Promise<AuthCallbackOutcome> {
    if (typeof window === 'undefined') return { type: 'none' };

    const searchParams = new URLSearchParams(window.location.search);
    const hashRaw = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
    const hashParams = new URLSearchParams(hashRaw);

    const errorParam = hashParams.get('error') || searchParams.get('error');
    const errorDesc =
      hashParams.get('error_description') || searchParams.get('error_description') || '';

    const cleanUrl = () => {
      try {
        const nextUrl = `${window.location.pathname}${window.location.search}`;
        window.history.replaceState({}, '', nextUrl);
      } catch {
        // Ignore history API errors
      }
    };

    if (errorParam) {
      cleanUrl();
      const friendly =
        errorParam === 'access_denied'
          ? 'Google sign-in was cancelled. You can try again or continue with email.'
          : errorDesc || 'Authentication could not be completed. Please try again.';
      return { type: 'error', error: friendly };
    }

    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token') || '';
    const expiresIn = parseInt(hashParams.get('expires_in') || '3600', 10);
    const flowType = hashParams.get('type') || '';

    if (!accessToken || !isSupabaseConfigured) {
      return { type: 'none' };
    }

    // Verify user directly from Supabase Auth endpoint (never blindly trust hash claims)
    const { data: supaUser, error: userErr } = await supabaseFetch<any>(
      '/auth/v1/user',
      { method: 'GET' },
      accessToken
    );

    cleanUrl();

    if (userErr || !supaUser?.id) {
      return {
        type: 'error',
        error: userErr?.message || 'Your sign-in session expired or could not be verified. Please try again.',
      };
    }

    // Fetch existing CHOP profile if present (single identity across Google + Email)
    const { data: profileRows } = await supabaseFetch<any[]>(
      `/rest/v1/profiles?id=eq.${supaUser.id}&select=*`,
      { method: 'GET' },
      accessToken
    );
    const existingProfile = Array.isArray(profileRows) && profileRows.length > 0 ? profileRows[0] : null;
    const customer = mapSupabaseUserToCustomer(supaUser, existingProfile, fallbackLocation);

    // Ensure profile row exists without duplicating or overwriting existing customer identity
    if (!existingProfile) {
      await supabaseFetch(
        '/rest/v1/profiles',
        {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify({
            id: customer.id,
            full_name: customer.fullName,
            display_name: customer.displayName,
            email: customer.email,
            phone: customer.phone || null,
            role: customer.role,
            preferred_location: customer.preferredLocation,
            auth_providers: customer.authProviders,
            onboarding_completed: customer.onboardingCompleted,
            email_verified: customer.emailVerified,
          }),
        },
        accessToken
      );
    }

    const session: AuthSession = {
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresIn * 1000,
      user: customer,
    };
    setStoredSession(session);
    saveStoredAccount(customer);

    return {
      type: flowType === 'recovery' ? 'recovery' : 'oauth_success',
      session,
    };
  },

  async register(params: {
    email: string;
    password: string;
    preferredLocation: LocationArea;
    fullName?: string;
    phone?: string;
  }): Promise<{ user: CustomerUser | null; requiresEmailVerification?: boolean; error?: string }> {
    if (isNetworkOffline()) {
      return {
        user: null,
        error: 'You appear to be offline. Connect to the internet to create your CHOP account.',
      };
    }

    const emailToUse = params.email.trim().toLowerCase();
    const fallbackName = params.fullName?.trim() || emailToUse.split('@')[0];

    if (isSupabaseConfigured) {
      const emailRedirectTo = `${window.location.origin}${window.location.pathname}`;
      const { data, error } = await supabaseFetch<any>('/auth/v1/signup', {
        method: 'POST',
        body: JSON.stringify({
          email: emailToUse,
          password: params.password,
          data: {
            full_name: fallbackName,
            display_name: params.fullName?.trim() || '',
            preferred_location: params.preferredLocation,
            role: 'customer',
            onboarding_completed: false,
          },
          gotrue_meta_security: {},
          redirect_to: emailRedirectTo,
        }),
      });

      if (error) {
        return { user: null, error: error.message };
      }

      const supaUser = data?.user || data;
      const hasSession = Boolean(data?.access_token);

      const user: CustomerUser = {
        id: supaUser?.id || `usr_${Date.now()}`,
        fullName: fallbackName,
        displayName: params.fullName?.trim() || fallbackName,
        email: emailToUse,
        emailVerified: Boolean(supaUser?.email_confirmed_at || hasSession),
        phone: params.phone?.trim() || '',
        role: 'customer',
        preferredLocation: params.preferredLocation,
        foodPreferences: [],
        authProviders: ['email'],
        onboardingCompleted: false,
        createdAt: supaUser?.created_at || new Date().toISOString(),
      };

      if (!hasSession) {
        return { user, requiresEmailVerification: true };
      }

      await supabaseFetch(
        '/rest/v1/profiles',
        {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify({
            id: user.id,
            full_name: user.fullName,
            display_name: user.displayName,
            email: user.email,
            role: 'customer',
            preferred_location: user.preferredLocation,
            auth_providers: ['email'],
            onboarding_completed: false,
            email_verified: true,
          }),
        },
        data.access_token
      );

      setStoredSession({
        accessToken: data.access_token,
        refreshToken: data.refresh_token || '',
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        user,
      });
      saveStoredAccount(user);

      return { user, requiresEmailVerification: false };
    }

    // Local Persistence mode (dev/offline fallback) with salted cryptographic hash
    const existingAccounts = getStoredAccounts();
    const isDuplicate = existingAccounts.some((a) => a.email.toLowerCase() === emailToUse);

    if (isDuplicate) {
      return {
        user: null,
        error: 'An account with this email already exists. Switch to Sign In instead.',
      };
    }

    const salt = generateSalt();
    const passwordHash = await hashSecret(params.password, salt);

    const user: CustomerUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      fullName: fallbackName,
      displayName: params.fullName?.trim() || '',
      email: emailToUse,
      emailVerified: true,
      phone: params.phone?.trim() || '',
      role: 'customer',
      preferredLocation: params.preferredLocation,
      foodPreferences: [],
      authProviders: ['email'],
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
    };

    saveStoredAccount({ ...user, passwordSalt: salt, passwordHash });

    setStoredSession({
      accessToken: `tok_local_${Date.now()}`,
      refreshToken: `ref_local_${Date.now()}`,
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
      user,
    });

    return { user, requiresEmailVerification: false };
  },

  async login(
    identifier: string,
    password?: string
  ): Promise<{ user: CustomerUser | null; error?: string }> {
    if (isNetworkOffline()) {
      return {
        user: null,
        error: 'You are currently offline. Check your connection and try signing in again.',
      };
    }

    const cleaned = identifier.trim().toLowerCase();

    if (isSupabaseConfigured) {
      if (!password) {
        return { user: null, error: 'Please enter your password to sign in.' };
      }

      const { data, error } = await supabaseFetch<any>('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: JSON.stringify({
          email: cleaned,
          password,
        }),
      });

      if (error) {
        return { user: null, error: error.message };
      }

      const accessToken = data.access_token;
      const { data: profileRows } = await supabaseFetch<any[]>(
        `/rest/v1/profiles?id=eq.${data.user?.id}&select=*`,
        { method: 'GET' },
        accessToken
      );
      const profile = Array.isArray(profileRows) && profileRows.length > 0 ? profileRows[0] : null;
      const user = mapSupabaseUserToCustomer(data.user, profile);

      setStoredSession({
        accessToken,
        refreshToken: data.refresh_token || '',
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        user,
      });
      saveStoredAccount(user);

      return { user };
    }

    // Local Persistence mode: strict credential verification (never creates fake users)
    const accounts = getStoredAccounts();
    const matchedAccount = accounts.find(
      (a) =>
        a.email.toLowerCase() === cleaned ||
        (a.username && normalizeUsername(a.username) === normalizeUsername(cleaned))
    );

    if (matchedAccount) {
      if (matchedAccount.passwordHash && matchedAccount.passwordSalt) {
        if (!password) {
          return { user: null, error: 'Please enter your password to sign in.' };
        }
        const computed = await hashSecret(password, matchedAccount.passwordSalt);
        if (computed !== matchedAccount.passwordHash) {
          return {
            user: null,
            error: 'Incorrect password. Please verify your password or reset it.',
          };
        }
      }

      const { passwordHash: _ph, passwordSalt: _ps, ...user } = matchedAccount;
      setStoredSession({
        accessToken: `tok_local_${Date.now()}`,
        refreshToken: `ref_local_${Date.now()}`,
        expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000,
        user,
      });

      return { user };
    }

    return {
      user: null,
      error: 'No CHOP account found with that email. Create an account to get started.',
    };
  },

  async updateProfile(
    userId: string,
    updates: {
      displayName?: string;
      username?: string;
      foodPreferences?: MainCategorySlug[];
      preferredLocation?: LocationArea;
      onboardingCompleted?: boolean;
      phone?: string;
    }
  ): Promise<{ user: CustomerUser | null; error?: string }> {
    const session = getStoredSession();
    const current = session?.user;
    if (!current || current.id !== userId) {
      return { user: null, error: 'Please sign in again to update your profile.' };
    }

    if (updates.username !== undefined) {
      const avail = await this.checkUsernameAvailability(updates.username, userId);
      if (!avail.available) {
        return { user: null, error: avail.error || 'Username is unavailable.' };
      }
      updates.username = avail.normalized;
    }

    const nextDisplay = updates.displayName?.trim() || current.displayName;
    const updatedUser: CustomerUser = {
      ...current,
      displayName: nextDisplay,
      fullName: nextDisplay,
      ...(updates.username !== undefined ? { username: updates.username } : {}),
      ...(updates.foodPreferences !== undefined ? { foodPreferences: updates.foodPreferences } : {}),
      ...(updates.preferredLocation !== undefined ? { preferredLocation: updates.preferredLocation } : {}),
      ...(updates.onboardingCompleted !== undefined ? { onboardingCompleted: updates.onboardingCompleted } : {}),
      ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
    };

    if (isSupabaseConfigured && session.accessToken && !session.accessToken.startsWith('tok_local_')) {
      const { error } = await supabaseFetch(
        `/rest/v1/profiles?id=eq.${userId}`,
        {
          method: 'PATCH',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({
            full_name: updatedUser.fullName,
            display_name: updatedUser.displayName,
            username: updatedUser.username || null,
            food_preferences: updatedUser.foodPreferences || [],
            preferred_location: updatedUser.preferredLocation,
            onboarding_completed: Boolean(updatedUser.onboardingCompleted),
            phone: updatedUser.phone || null,
            updated_at: new Date().toISOString(),
          }),
        },
        session.accessToken
      );

      if (error) {
        if (error.message.toLowerCase().includes('unique') || error.message.toLowerCase().includes('duplicate')) {
          return { user: null, error: `@${updatedUser.username} was just taken. Please pick another username.` };
        }
        return { user: null, error: error.message };
      }

      // Mirror non-sensitive identity metadata on auth user
      await supabaseFetch(
        '/auth/v1/user',
        {
          method: 'PUT',
          body: JSON.stringify({
            data: {
              full_name: updatedUser.fullName,
              display_name: updatedUser.displayName,
              username: updatedUser.username,
              preferred_location: updatedUser.preferredLocation,
              food_preferences: updatedUser.foodPreferences || [],
              onboarding_completed: Boolean(updatedUser.onboardingCompleted),
            },
          }),
        },
        session.accessToken
      );
    }

    setStoredSession({ ...session, user: updatedUser });
    const existingStored = getStoredAccounts().find((a) => a.id === userId);
    saveStoredAccount({
      ...existingStored,
      ...updatedUser,
    });

    return { user: updatedUser };
  },

  async updateEmail(newEmail: string): Promise<{ success: boolean; error?: string }> {
    const cleaned = newEmail.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    const session = getStoredSession();
    if (!session) return { success: false, error: 'Session expired. Please sign in again.' };

    if (isSupabaseConfigured && !session.accessToken.startsWith('tok_local_')) {
      const { error } = await supabaseFetch(
        '/auth/v1/user',
        {
          method: 'PUT',
          body: JSON.stringify({ email: cleaned }),
        },
        session.accessToken
      );
      if (error) return { success: false, error: error.message };
      return { success: true };
    }

    const updatedUser: CustomerUser = { ...session.user, email: cleaned };
    setStoredSession({ ...session, user: updatedUser });
    const existing = getStoredAccounts().find((a) => a.id === session.user.id);
    saveStoredAccount({ ...existing, ...updatedUser });
    return { success: true };
  },

  async changePassword(newPassword: string): Promise<{ success: boolean; error?: string }> {
    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return {
        success: false,
        error: 'Password must be at least 8 characters and include at least 1 letter and 1 number.',
      };
    }

    const session = getStoredSession();
    if (!session) return { success: false, error: 'Session expired. Please sign in again.' };

    if (isSupabaseConfigured && !session.accessToken.startsWith('tok_local_')) {
      const { error } = await supabaseFetch(
        '/auth/v1/user',
        {
          method: 'PUT',
          body: JSON.stringify({ password: newPassword }),
        },
        session.accessToken
      );
      if (error) return { success: false, error: error.message };
      return { success: true };
    }

    const salt = generateSalt();
    const passwordHash = await hashSecret(newPassword, salt);
    const existing = getStoredAccounts().find((a) => a.id === session.user.id);
    saveStoredAccount({
      ...(existing || session.user),
      passwordSalt: salt,
      passwordHash,
    });
    return { success: true };
  },

  async recoverPassword(email: string): Promise<{ success: boolean; error?: string }> {
    if (isNetworkOffline()) {
      return { success: false, error: 'You appear to be offline. Reconnect to request a reset link.' };
    }
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    if (isSupabaseConfigured) {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error } = await supabaseFetch('/auth/v1/recover', {
        method: 'POST',
        body: JSON.stringify({ email: cleaned, redirect_to: redirectTo }),
      });
      if (error) return { success: false, error: error.message };
    }
    return { success: true };
  },

  async resendVerificationEmail(email: string): Promise<{ success: boolean; error?: string }> {
    if (isNetworkOffline()) {
      return { success: false, error: 'You appear to be offline. Check your connection and retry.' };
    }
    if (!isSupabaseConfigured) return { success: true };
    const { error } = await supabaseFetch('/auth/v1/resend', {
      method: 'POST',
      body: JSON.stringify({ type: 'signup', email: email.trim().toLowerCase() }),
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  },

  async claimVerifiedGuestOrders(): Promise<number> {
    if (!isSupabaseConfigured) return 0;
    const session = getStoredSession();
    if (!session || session.accessToken.startsWith('tok_local_') || !session.user.emailVerified) {
      return 0;
    }
    const { data, error } = await supabaseFetch<number>(
      '/rest/v1/rpc/claim_verified_guest_orders',
      { method: 'POST', body: '{}' },
      session.accessToken
    );
    if (error || typeof data !== 'number') return 0;
    return data;
  },

  async restoreSession(): Promise<CustomerUser | null> {
    const session = getStoredSession();
    if (!session) return null;

    if (isSupabaseConfigured && !session.accessToken.startsWith('tok_local_') && !isNetworkOffline()) {
      const { data: supaUser, error } = await supabaseFetch<any>(
        '/auth/v1/user',
        { method: 'GET' },
        session.accessToken
      );
      if (error || !supaUser?.id) {
        // Attempt refresh token if expired
        if (session.refreshToken) {
          const { data: refreshed } = await supabaseFetch<any>(
            '/auth/v1/token?grant_type=refresh_token',
            {
              method: 'POST',
              body: JSON.stringify({ refresh_token: session.refreshToken }),
            }
          );
          if (refreshed?.access_token && refreshed?.user) {
            const { data: profileRows } = await supabaseFetch<any[]>(
              `/rest/v1/profiles?id=eq.${refreshed.user.id}&select=*`,
              { method: 'GET' },
              refreshed.access_token
            );
            const profile = Array.isArray(profileRows) && profileRows.length > 0 ? profileRows[0] : null;
            const user = mapSupabaseUserToCustomer(refreshed.user, profile);
            setStoredSession({
              accessToken: refreshed.access_token,
              refreshToken: refreshed.refresh_token || session.refreshToken,
              expiresAt: Date.now() + (refreshed.expires_in || 3600) * 1000,
              user,
            });
            return user;
          }
        }
        clearStoredSession();
        return null;
      }

      const { data: profileRows } = await supabaseFetch<any[]>(
        `/rest/v1/profiles?id=eq.${supaUser.id}&select=*`,
        { method: 'GET' },
        session.accessToken
      );
      const profile = Array.isArray(profileRows) && profileRows.length > 0 ? profileRows[0] : null;
      const freshUser = mapSupabaseUserToCustomer(supaUser, profile);
      setStoredSession({ ...session, user: freshUser });
      return freshUser;
    }

    return session.user;
  },

  logout(): void {
    clearStoredSession();
  },

  getCurrentUser(): CustomerUser | null {
    const session = getStoredSession();
    return session?.user || null;
  },
};
