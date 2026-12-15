import { useCallback, useState } from 'react';
import { Store } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { navigate } from '../../../router/navigation';
import { adminOpsApi } from '../../../services/api/adminOps';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { sectionHref } from '../../sections';
import { KpiGrid, KpiTile } from '../../shared/KpiTile';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { SearchField } from '../../shared/SearchField';
import { VendorDetailSheet } from './VendorDetailSheet';
import { VENDOR_COLUMNS, VendorCard } from './vendorColumns';
import { vendorStats } from './vendorStats';

export function VendorsSection() {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const q = useDebouncedValue(search.trim());
  const loader = useCallback(
    (token: string, signal: AbortSignal) => adminOpsApi.vendors(token, q, signal).then((result) => result.vendors),
    [q]
  );
  const vendors = useAdminQuery(loader, 'vendors');
  const list = vendors.data ?? [];
  const stats = vendorStats(list);
  const open = list.find((vendor) => vendor.id === openId) ?? null;

  return (
    <>
      {vendors.data && !q && (
        <KpiGrid>
          <KpiTile label="Vendors" value={stats.total.toLocaleString()} />
          <KpiTile label="Live" value={stats.live.toLocaleString()} accent />
          <KpiTile label="Not live" value={stats.notLive.toLocaleString()} />
          <KpiTile label="Invite pending" value={stats.invitePending.toLocaleString()} />
          <KpiTile label="Paused" value={stats.paused.toLocaleString()} />
          <KpiTile label="Avg rating" value={stats.averageRating ? `★ ${stats.averageRating.toFixed(1)}` : '—'} hint="Rated vendors" />
        </KpiGrid>
      )}
      <Card title="Vendors" actions={<RefreshButton loading={vendors.loading} onClick={vendors.reload} />}>
        <div className="space-y-3">
          <SearchField label="Search vendors" placeholder="Business, owner, phone, email" value={search} onChange={setSearch} />
          {vendors.data && vendors.error && <Alert tone="error">{vendors.error}</Alert>}
          <ListState
            loading={vendors.loading}
            error={vendors.error}
            hasData={Boolean(vendors.data)}
            isEmpty={list.length === 0}
            onRetry={vendors.reload}
            loadingLabel="Loading vendors…"
            empty={
              q
                ? {
                    icon: Store,
                    title: 'No vendors match',
                    text: 'Try a different name, phone or email.',
                    action: (
                      <Button variant="secondary" onClick={() => setSearch('')}>
                        Clear search
                      </Button>
                    ),
                  }
                : {
                    icon: Store,
                    title: 'No vendor accounts yet',
                    text: 'Approve a vendor application in the waitlist and create their account to see them here.',
                    action: (
                      <Button variant="secondary" onClick={() => navigate(sectionHref('waitlist'))}>
                        Open waitlist
                      </Button>
                    ),
                  }
            }
          >
            <ResponsiveList
              label="Vendors"
              items={list}
              columns={VENDOR_COLUMNS}
              getKey={(vendor) => vendor.id}
              renderCard={(vendor) => <VendorCard vendor={vendor} />}
              onOpen={(vendor) => setOpenId(vendor.id)}
            />
          </ListState>
        </div>
      </Card>
      {open && <VendorDetailSheet key={open.id} vendor={open} onClose={() => setOpenId(null)} onChanged={vendors.reload} />}
    </>
  );
}
