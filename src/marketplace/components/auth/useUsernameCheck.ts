import { useEffect, useState } from 'react';
import { checkUsernameAvailability, type UsernameCheck } from '../../api/usernameCheck';
import { normalizeUsername, validateUsernameFormat } from '../../lib/authRules';

export interface UsernameState extends UsernameCheck {
  checking: boolean;
  touched: boolean;
}

const IDLE: UsernameState = { checking: false, touched: false, available: false, suggestions: [] };

export function useUsernameCheck(value: string, current: string | undefined, token: string | null, enabled = true): UsernameState {
  const [state, setState] = useState<UsernameState>(IDLE);

  useEffect(() => {
    if (!enabled) return;
    const raw = value.trim();
    if (!raw || normalizeUsername(raw) === normalizeUsername(current ?? '')) {
      setState({ ...IDLE, available: Boolean(raw) });
      return;
    }
    const format = validateUsernameFormat(raw);
    if (!format.valid) {
      setState({ checking: false, touched: true, available: false, error: format.error, suggestions: [] });
      return;
    }
    let cancelled = false;
    setState((previous) => ({ ...previous, checking: true, touched: true, error: undefined }));
    const timer = window.setTimeout(async () => {
      const result = await checkUsernameAvailability(raw, token);
      if (!cancelled) setState({ ...result, checking: false, touched: true });
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, current, token, enabled]);

  return state;
}
