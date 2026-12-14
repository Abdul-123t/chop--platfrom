import { useState } from 'react';
import { Banknote, History } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Card } from '../../../components/ui/Card';
import { adminCareApi } from '../../../services/api/adminCare';
import { useAdminAction } from '../../hooks/useAdminAction';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import { KpiGrid, KpiTile } from '../../shared/KpiTile';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { ResponsiveList } from '../../shared/ResponsiveList';
import { SectionNote } from '../../shared/SectionNote';
import { naira } from '../../utils/money';
import { PayoutDialogs, type PayoutDialog } from './PayoutDialogs';
import { DueCard, dueColumns } from './dueColumns';
import { PayoutCard, historyColumns } from './historyColumns';

function loadPayouts(token: string, signal: AbortSignal) {
  return adminCareApi.payouts(token, signal);
}

export function PayoutsSection() {
  const summary = useAdminQuery(loadPayouts, 'payouts');
  const [dialog, setDialog] = useState<PayoutDialog | null>(null);
  const { run, pending, error, clearError, token } = useAdminAction();
  const data = summary.data;
  const due = data?.due ?? [];
  const payouts = data?.payouts ?? [];
  const pendingPayouts = payouts.filter((payout) => payout.status === 'PENDING');

  const close = () => {
    clearError();
    setDialog(null);
  };

  const create = async (vendorId: string, note: string) => {
    const result = await run(() => adminCareApi.createPayout(token, vendorId, note || undefined));
    if (!result) return;
    close();
    summary.reload();
  };

  const markPaid = async (id: string, reference: string) => {
    const result = await run(() => adminCareApi.markPayoutPaid(token, id, reference));
    if (!result) return;
    close();
    summary.reload();
  };

  const openCreate = (item: (typeof due)[number]) => setDialog({ kind: 'create', due: item });
  const openPaid = (payout: (typeof payouts)[number]) => setDialog({ kind: 'paid', payout });

  return (
    <>
      {data && (
        <KpiGrid>
          <KpiTile label="Due now" value={naira(due.reduce((sum, item) => sum + item.net, 0))} hint={`${due.length} vendors`} accent />
          <KpiTile label="To transfer" value={naira(pendingPayouts.reduce((sum, payout) => sum + payout.net, 0))} hint={`${pendingPayouts.length} payouts`} />
          <KpiTile
            label="Paid out"
            value={naira(payouts.filter((payout) => payout.status === 'PAID').reduce((sum, payout) => sum + payout.net, 0))}
          />
          <KpiTile label="Commission" value={naira(payouts.reduce((sum, payout) => sum + payout.commission, 0))} />
          <KpiTile label="Rate" value={`${data.commissionPercent}%`} hint="Commission, in Settings" />
        </KpiGrid>
      )}
      {data && summary.error && <Alert tone="error">{summary.error}</Alert>}
      <Card title="Due for payout" actions={<RefreshButton loading={summary.loading} onClick={summary.reload} />}>
        <ListState
          loading={summary.loading}
          error={summary.error}
          hasData={Boolean(data)}
          isEmpty={due.length === 0}
          onRetry={summary.reload}
          loadingLabel="Loading payouts…"
          empty={{
            icon: Banknote,
            title: 'Nothing due right now',
            text: 'Completed orders paid online that are not yet in a payout appear here, grouped by vendor.',
          }}
        >
          <div className="space-y-2">
            <SectionNote>Completed, paid online orders not yet in a payout. Pay on delivery orders are settled by the vendor directly.</SectionNote>
            <ResponsiveList
              label="Payouts due"
              items={due}
              columns={dueColumns(openCreate)}
              getKey={(item) => item.vendorId}
              renderCard={(item) => <DueCard due={item} onCreate={openCreate} />}
            />
          </div>
        </ListState>
      </Card>
      {data && (
        <Card title="Payout history">
          <ListState
            loading={false}
            error={null}
            hasData
            isEmpty={payouts.length === 0}
            onRetry={summary.reload}
            empty={{ icon: History, title: 'No payouts yet', text: 'Payouts you create are listed here until you mark them paid.' }}
          >
            <ResponsiveList
              label="Payout history"
              items={payouts}
              columns={historyColumns(openPaid)}
              getKey={(payout) => payout.id}
              renderCard={(payout) => <PayoutCard payout={payout} onMarkPaid={openPaid} />}
            />
          </ListState>
        </Card>
      )}
      {dialog && <PayoutDialogs dialog={dialog} pending={pending} error={error} onCreate={create} onMarkPaid={markPaid} onClose={close} />}
    </>
  );
}
