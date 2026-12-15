import { usernameSuggestions, validateUsernameFormat } from '../lib/authRules';
import { customerApi } from './customerApi';

export interface UsernameCheck {
  available: boolean;
  error?: string;
  suggestions: string[];
}

export async function checkUsernameAvailability(raw: string, token?: string | null): Promise<UsernameCheck> {
  const format = validateUsernameFormat(raw);
  if (!format.valid) return { available: false, error: format.error, suggestions: [] };
  try {
    const result = await customerApi.usernameAvailable(format.normalized, token ?? undefined);
    if (result.available) return { available: true, suggestions: [] };
    const candidates = usernameSuggestions(format.normalized);
    const checks = await Promise.allSettled(candidates.map((candidate) => customerApi.usernameAvailable(candidate, token ?? undefined)));
    const suggestions = candidates.filter((_, index) => {
      const check = checks[index];
      return check?.status === 'fulfilled' && check.value.available;
    });
    return { available: false, error: result.reason || 'That username is taken.', suggestions };
  } catch (caught) {
    return { available: false, error: caught instanceof Error ? caught.message : 'Could not check that username.', suggestions: [] };
  }
}
