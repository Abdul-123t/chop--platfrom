import { useState } from 'react';
import { Alert } from '../../components/ui/Alert';
import { mutedText } from '../../components/ui/styles';
import { adminApi } from '../../services/api/admin';
import { navigate } from '../../router/navigation';
import { useAdmin } from '../context/AdminContext';
import { useAdminQuery } from '../hooks/useAdminQuery';
import { sectionHref } from '../sections';
import type { AudienceKind, Subscriber } from '../types';
import { NewsletterView } from './NewsletterView';
import { SubscriberDetailPanel } from './SubscriberDetailPanel';
import { SubscribersView } from './SubscribersView';

export function WaitlistWorkspace({ section }: { section: 'waitlist' | 'newsletter' }) {
  const { token, onUnauthorized, versions } = useAdmin();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [audienceKind, setAudienceKind] = useState<AudienceKind>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const overview = useAdminQuery(adminApi.subscribers, 'waitlist');
  const { reload, setData } = overview;

  const effectiveAudience: AudienceKind = audienceKind === 'selected' && selected.size === 0 ? 'all' : audienceKind;
  const openSubscriber = overview.data?.subscribers.find((subscriber) => subscriber.id === openId) ?? null;

  const handleUpdated = (updated: Subscriber) => {
    setData((current) =>
      current
        ? { ...current, subscribers: current.subscribers.map((subscriber) => (subscriber.id === updated.id ? updated : subscriber)) }
        : current
    );
  };

  const handleDeleted = (id: string) => {
    setOpenId(null);
    setSelected((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
    reload();
  };

  return (
    <>
      {overview.error && <Alert tone="error">{overview.error}</Alert>}
      {!overview.data && overview.loading && (
        <div className={`py-10 text-center text-[13px] ${mutedText}`}>Loading waitlist…</div>
      )}
      {overview.data && (
        <>
          <div hidden={section !== 'waitlist'}>
            <SubscribersView
              overview={overview.data}
              loading={overview.loading}
              onReload={reload}
              selected={selected}
              onSelectedChange={setSelected}
              onEmailSelected={() => {
                setAudienceKind('selected');
                navigate(sectionHref('newsletter'));
              }}
              onOpen={setOpenId}
            />
          </div>
          <div hidden={section !== 'newsletter'}>
            <NewsletterView
              token={token}
              subscribers={overview.data.subscribers}
              selected={selected}
              audienceKind={effectiveAudience}
              onAudienceKindChange={setAudienceKind}
              historyVersion={versions.newsletter}
              onUnauthorized={onUnauthorized}
            />
          </div>
        </>
      )}
      {openSubscriber && (
        <SubscriberDetailPanel
          key={openSubscriber.id}
          token={token}
          subscriber={openSubscriber}
          onClose={() => setOpenId(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
          onUnauthorized={onUnauthorized}
        />
      )}
    </>
  );
}
