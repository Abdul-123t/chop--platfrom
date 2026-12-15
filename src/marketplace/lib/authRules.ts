export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function validateUsernameFormat(raw: string): { valid: boolean; normalized: string; error?: string } {
  const normalized = normalizeUsername(raw);
  if (normalized.length < 3) return { valid: false, normalized, error: 'Usernames need at least 3 characters.' };
  if (normalized.length > 20) return { valid: false, normalized, error: 'Usernames can be up to 20 characters.' };
  if (!/^[a-z0-9_]+$/.test(normalized)) {
    return { valid: false, normalized, error: 'Use lowercase letters, numbers or underscores only.' };
  }
  return { valid: true, normalized };
}

export function validatePasswordStrength(password: string) {
  const hasMinLength = password.trim().length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  return { hasMinLength, hasLetter, hasNumber, valid: hasMinLength && hasLetter && hasNumber };
}

export function isNetworkOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isPhone(value: string): boolean {
  return /^\+?[\d\s-]{7,20}$/.test(value.trim()) && value.replace(/\D/g, '').length >= 10;
}

export function usernameSuggestions(base: string): string[] {
  const root = normalizeUsername(base).replace(/[^a-z0-9_]/g, '').slice(0, 14) || 'chop';
  const year = new Date().getFullYear() % 100;
  return [`${root}_eats`, `${root}${year}`, `${root}_ng`].map((value) => value.slice(0, 20));
}
