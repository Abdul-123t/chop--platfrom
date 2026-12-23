import { useMemo, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Card } from '../../../components/ui/Card';
import { Segmented } from '../../../components/ui/Segmented';
import { adminApi } from '../../../services/api/admin';
import { SubscriberDetailPanel } from '../../components/SubscriberDetailPanel';
import { useAdmin } from '../../context/AdminContext';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import { KpiTile } from '../../shared/KpiTile';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { compactField } from '../../shared/fieldStyles';
import type { Subscriber } from '../../types';
import { APPLICATION_COLUMNS, ApplicationCard } from './applicationColumns';
import { APPLICATION_FILTERS, matchesFilter, matchesQuery, type ApplicationFilter } from './applicationMeta';

export function ApplicationsSection() {
  const { token, onUnauthorized } = useAdmin();
  const [filter, setFilter] = useState<ApplicationFilter>('review');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const waitlist = useAdminQuery(adminApi.subscribers, 'waitlist');
  const { setData, reload } = waitlist;

  const applications = useMemo(
    () => (waitlist.data?.subscribers ?? []).filter((entry) => entry.type === 'vendor'),
    [waitlist.data]
  );
  const shown = applications.filter((entry) => matchesFilter(entry, filter) && matchesQuery(entry, query));
  const counts = {
    review: applications.filter((entry) => matchesFilter(entry, 'review')).length,
    approved: applications.filter((entry) => matchesFilter(entry, 'approved')).length,
    live: applications.filter((entry) => entry.account?.published && !entry.account.suspended).length,
    waiting: applications.filter((entry) => entry.status === 'APPROVED' && !entry.account).length,
  };
  const open = applications.find((entry) => entry.id === openId) ?? null;

  const handleUpdated = (updated: Subscriber) => {
    setData((current) =>
      current ? { ...current, subscribers: current.subscribers.map((entry) => (entry.id === updated.id ? updated : entry)) } : current
    );
  };

  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <KpiTile label="To review" value={counts.review.toLocaleString()} hint="New applications" />
        <KpiTile label="Approved" value={counts.approved.toLocaleString()} hint="All time" />
        <KpiTile label="Need account" value={counts.waiting.toLocaleString()} hint="Approved, no store yet" />
        <KpiTile label="Live stores" value={counts.live.toLocaleString()} hint="From applications" />
      </dl>
      <Card title="Vendor applications" actions={<RefreshButton loading={waitlist.loading} onClick={reload} />}>
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <Segmented<ApplicationFilter>
              label="Filter applications"
              value={filter}
              onChange={setFilter}
              options={APPLICATION_FILTERS.map((option) => ({
                ...option,
                label: option.value === 'review' && counts.review > 0 ? `${option.label} (${counts.review})` : option.label,
              }))}
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search business, owner, phone"
              aria-label="Search applications"
              className={`${compactField} sm:max-w-xs sm:ml-auto`}
            />
          </div>
          {waitlist.data && waitlist.error && <Alert tone="error">{waitlist.error}</Alert>}
          <ListState
            loading={waitlist.loading}
            error={waitlist.error}
            hasData={Boolean(waitlist.data)}
            isEmpty={shown.length === 0}
            onRetry={reload}
            loadingLabel="Loading applications…"
            empty={{
              icon: ClipboardCheck,
              title:
                applications.length === 0
                  ? 'No vendor applications yet'
                  : filter === 'review' && !query
                    ? 'All caught up'
                    : 'Nothing matches',
              text:
                applications.length === 0
                  ? 'Applications from the For Vendors page appear here instantly.'
                  : filter === 'review' && !query
                    ? 'No applications are waiting for review.'
                    : 'Try another filter or search.',
            }}
          >
            <ResponsiveList
              label="Vendor applications"
              items={shown}
              columns={APPLICATION_COLUMNS}
              getKey={(entry) => entry.id}
              renderCard={(entry) => <ApplicationCard entry={entry} />}
              onOpen={(entry) => setOpenId(entry.id)}
            />
          </ListState>
        </div>
      </Card>
      {open && (
        <SubscriberDetailPanel
          key={open.id}
          token={token}
          subscriber={open}
          onClose={() => setOpenId(null)}
          onUpdated={handleUpdated}
          onDeleted={() => {
            setOpenId(null);
            reload();
          }}
          onUnauthorized={onUnauthorized}
        />
      )}
    </div>
  );
}
