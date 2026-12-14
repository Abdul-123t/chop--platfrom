import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { isEmail, isPhone, validatePasswordStrength } from '../../lib/authRules';
import { authInput, authLabel, authPrimary } from './authStyles';

interface Props {
  mode: 'signin' | 'signup';
  identifier: string;
  onIdentifier: (value: string) => void;
  busy: boolean;
  onForgot: () => void;
  onSubmit: (identifier: string, password: string) => Promise<void>;
  onError: (message: string) => void;
}

export const CredentialsForm: React.FC<Props> = ({ mode, identifier, onIdentifier, busy, onForgot, onSubmit, onError }) => {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const strength = validatePasswordStrength(password);
  const signup = mode === 'signup';

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = identifier.trim();
    if (signup && !isEmail(value) && !isPhone(value)) {
      onError('Enter a valid email address or phone number.');
      return;
    }
    if (!signup && value.length < 3) {
      onError('Enter your email, phone number or username.');
      return;
    }
    if (signup && !strength.valid) {
      onError('Password must be at least 8 characters with at least 1 letter and 1 number.');
      return;
    }
    if (!signup && !password) {
      onError('Please enter your password to sign in.');
      return;
    }
    await onSubmit(isEmail(value) ? value.toLowerCase() : value, password);
    setPassword('');
  };

  return (
    <form onSubmit={submit} className="space-y-3.5" noValidate>
      <div>
        <label className={authLabel} htmlFor="chop-auth-identifier">
          {signup ? 'Email or Phone Number' : 'Email, Phone or Username'}
        </label>
        <input
          id="chop-auth-identifier"
          autoComplete="username"
          autoCapitalize="none"
          value={identifier}
          onChange={(e) => onIdentifier(e.target.value)}
          placeholder={signup ? 'you@example.com or 0801 234 5678' : 'you@example.com, 0801… or @username'}
          className={authInput}
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-[var(--chop-text)]" htmlFor="chop-auth-password">
            Password
          </label>
          {!signup && (
            <button type="button" onClick={onForgot} className="text-[11px] font-semibold text-[#C45B3A] hover:underline">
              Forgot password?
            </button>
          )}
        </div>
        <div className="relative">
          <input
            id="chop-auth-password"
            type={show ? 'text' : 'password'}
            autoComplete={signup ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={signup ? 'Create a password (min. 8 characters)' : 'Enter your password'}
            className={`${authInput} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[var(--chop-muted)] hover:text-[var(--chop-text)]"
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {signup && password.length > 0 && (
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              [strength.hasMinLength, '8+ chars'],
              [strength.hasLetter, '1 letter'],
              [strength.hasNumber, '1 number'],
            ].map(([ok, label]) => (
              <span key={String(label)} className={ok ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-[var(--chop-muted)]'}>
                {ok ? '✓' : '•'} {label}
              </span>
            ))}
          </div>
        )}
      </div>
      <button type="submit" disabled={busy} className={authPrimary}>
        <span>{busy ? (signup ? 'Creating account…' : 'Signing in…') : signup ? 'Create Account' : 'Sign In'}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </form>
  );
};
