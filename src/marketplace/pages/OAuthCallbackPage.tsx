import React, { useEffect, useRef, useState } from 'react';
import { Loader2, ShieldAlert } from 'lucide-react';
import { consumeOAuthIntent, readOAuthFragment } from '../lib/oauth';
import { useStore } from '../lib/store';
import { primaryButton } from '../components/common/styles';
import { PageCard } from './PageCard';

export const OAuthCallbackPage: React.FC = () => {
  const { completeOAuth, navigateTo, openSignIn, setIsCartDrawerOpen } = useStore();
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const fragment = readOAuthFragment(window.location.hash);
    const intent = consumeOAuthIntent();
    if (fragment.error || !fragment.token) {
      setError(fragment.error || 'Google sign-in did not finish. Please try again.');
      return;
    }
    completeOAuth(fragment.token, fragment.expiresAt)
      .then(() => {
        navigateTo(fragment.next.startsWith('/account/oauth') ? '/' : fragment.next, { replace: true });
        if (intent?.openCart) setIsCartDrawerOpen(true);
      })
      .catch((caught: unknown) => setError(caught instanceof Error ? caught.message : 'Google sign-in failed.'));
  }, [completeOAuth, navigateTo, setIsCartDrawerOpen]);

  if (!error) return <PageCard icon={Loader2} spin title="Signing you in…" subtitle="Finishing Google sign-in." />;
  return (
    <PageCard icon={ShieldAlert} tone="error" title="Google sign-in failed" subtitle={error}>
      <button
        type="button"
        onClick={() => {
          navigateTo('/', { replace: true });
          openSignIn();
        }}
        className={`${primaryButton} w-full`}
      >
        Try again
      </button>
    </PageCard>
  );
};
