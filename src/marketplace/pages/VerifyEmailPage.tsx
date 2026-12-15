import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MailCheck, MailX } from 'lucide-react';
import { customerApi } from '../api/customerApi';
import { useStore } from '../lib/store';
import { primaryButton, secondaryButton } from '../components/common/styles';
import { PageCard } from './PageCard';

type State = { phase: 'working' } | { phase: 'done'; claimed: number } | { phase: 'error'; message: string };

export const VerifyEmailPage: React.FC = () => {
  const { refreshCustomer, reloadOrders, navigateTo, currentUser, openAccountModal } = useStore();
  const [state, setState] = useState<State>({ phase: 'working' });
  const started = useRef(false);

  useEffect(() => {
    document.title = 'Verify email · CHOP';
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.search).get('token') ?? '';
    if (!token) {
      setState({ phase: 'error', message: 'This verification link is incomplete. Open the latest link from your email.' });
      return;
    }
    customerApi
      .confirmEmail(token)
      .then((result) => {
        setState({ phase: 'done', claimed: result.claimedOrders });
        void refreshCustomer().catch(() => undefined);
        reloadOrders();
      })
      .catch((caught: unknown) => setState({ phase: 'error', message: caught instanceof Error ? caught.message : 'This link has expired.' }));
  }, [refreshCustomer, reloadOrders]);

  if (state.phase === 'working') return <PageCard icon={Loader2} spin title="Verifying your email…" />;
  if (state.phase === 'error') {
    return (
      <PageCard icon={MailX} tone="error" title="We could not verify this link" subtitle={state.message}>
        {currentUser ? (
          <button type="button" onClick={() => openAccountModal('settings')} className={`${primaryButton} w-full`}>
            Send a new link from Settings
          </button>
        ) : (
          <button type="button" onClick={() => navigateTo('/')} className={`${secondaryButton} w-full`}>
            Back to CHOP
          </button>
        )}
      </PageCard>
    );
  }
  return (
    <PageCard
      icon={MailCheck}
      tone="ok"
      title="Email verified"
      subtitle={state.claimed > 0 ? `${state.claimed} earlier order${state.claimed > 1 ? 's were' : ' was'} added to your account.` : 'Your CHOP account is all set.'}
    >
      <button type="button" onClick={() => (currentUser ? openAccountModal('orders') : navigateTo('/'))} className={`${primaryButton} w-full`}>
        {currentUser ? 'Go to my orders' : 'Start exploring'}
      </button>
    </PageCard>
  );
};
