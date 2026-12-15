import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { mutedText } from '../../../components/ui/styles';
import { useTokenQuery } from '../../../hooks/useTokenQuery';
import { vendorInsightsApi } from '../../../services/api/vendorInsights';
import { useVendor } from '../../VendorContext';
import { PageHeader } from '../PageHeader';
import { BankDetailsCard } from './BankDetailsCard';
import { PayoutHistory } from './PayoutHistory';
import { PayoutTiles } from './PayoutTiles';

export function PayoutsPage() {
  const { token, logout, payoutsVersion, overview } = useVendor();
  const query = useTokenQuery(token, vendorInsightsApi.payouts, logout);
  const { reload } = query;
  const { vendor } = overview;
  const bankMissing = !vendor.bankName || !vendor.accountNumber || !vendor.accountName;

  useEffect(() => {
    if (payoutsVersion > 0) reload();
  }, [payoutsVersion, reload]);

  return (
    <div className="space-y-3">
      <PageHeader
        title="Payouts"
        subtitle="Money CHOP sends you for orders customers paid online."
        actions={
          <Button variant="secondary" loading={query.loading} icon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />} onClick={reload}>
            Refresh
          </Button>
        }
      />

      <Alert tone="info">
        Pay on delivery orders are paid to you directly by the customer, so they are not part of payouts.
        {bankMissing && ' Add your bank details below so CHOP can pay you for online orders.'}
      </Alert>

      {query.error && <Alert tone="error">{query.error}</Alert>}
      {!query.data && query.loading && <div className={`py-6 text-center text-[13px] ${mutedText}`}>Loading payouts…</div>}

      {query.data && <PayoutTiles data={query.data} />}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] [&>*]:min-w-0 items-start">
        <BankDetailsCard key={`bank-${vendor.id}`} vendor={vendor} />
        {query.data && <PayoutHistory payouts={query.data.payouts} />}
      </div>
    </div>
  );
}
