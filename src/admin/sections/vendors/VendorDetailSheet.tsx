import { useCallback, useState } from 'react';
import { ExternalLink, Pause, Play, Receipt } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Sheet } from '../../../components/ui/Sheet';
import { mutedText } from '../../../components/ui/styles';
import { navigate } from '../../../router/navigation';
import { adminOpsApi } from '../../../services/api/adminOps';
import { DetailList } from '../../components/DetailList';
import { useAdminAction } from '../../hooks/useAdminAction';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import type { AdminVendor } from '../../model/vendors';
import { sectionHref } from '../../sections';
import { ConfirmSheet } from '../../shared/ConfirmSheet';
import { ListState } from '../../shared/ListState';
import { vendorPagePath } from '../../utils/contact';
import { naira } from '../../utils/money';
import { VendorBank } from './VendorBank';
import { VendorOrderCounts } from './VendorOrderCounts';
import { VendorStateBadge } from './VendorStateBadge';
import { profileRows } from './vendorRows';
import { ratingLabel } from './vendorStatus';

interface VendorDetailSheetProps {
  vendor: AdminVendor;
  onClose: () => void;
  onChanged: () => void;
}

const heading = `text-[11px] font-bold uppercase tracking-wide mb-1.5 ${mutedText}`;

export function VendorDetailSheet({ vendor, onClose, onChanged }: VendorDetailSheetProps) {
  const [confirming, setConfirming] = useState(false);
  const { run, pending, error, clearError, token } = useAdminAction();
  const loader = useCallback((authToken: string, signal: AbortSignal) => adminOpsApi.vendor(authToken, vendor.id, signal), [vendor.id]);
  const detail = useAdminQuery(loader, 'vendors');
  const current = detail.data?.vendor ?? vendor;

  const toggle = async () => {
    const result = await run(() => adminOpsApi.setVendorSuspended(token, vendor.id, !current.suspended));
    if (result === null) return;
    setConfirming(false);
    detail.reload();
    onChanged();
  };

  return (
    <>
      <Sheet
        title={vendor.businessName}
        onClose={onClose}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              variant="secondary"
              icon={<Receipt className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => navigate(sectionHref('orders', { vendorId: vendor.id }))}
            >
              Orders
            </Button>
            <Button
              variant="secondary"
              icon={current.suspended ? <Play className="w-3.5 h-3.5" aria-hidden="true" /> : <Pause className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => setConfirming(true)}
            >
              {current.suspended ? 'Unpause' : 'Pause'}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <VendorStateBadge vendor={current} />
            <span className={`text-[12px] ${mutedText}`}>{ratingLabel(current)}</span>
            <a
              href={vendorPagePath(vendor.slug)}
              target="_blank"
              rel="noreferrer"
              className="ml-auto inline-flex items-center gap-1 text-[12px] font-semibold text-[#E8772E] hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Public page
            </a>
          </div>
          {detail.data && detail.error && <Alert tone="error">{detail.error}</Alert>}
          <ListState
            loading={detail.loading}
            error={detail.error}
            hasData={Boolean(detail.data)}
            isEmpty={false}
            onRetry={detail.reload}
            loadingLabel="Loading vendor…"
            empty={{ icon: Receipt, title: '', text: '' }}
          >
            {detail.data && (
              <div className="space-y-4">
                <section>
                  <h3 className={heading}>Sales</h3>
                  <div className="text-[13px] mb-2">
                    Completed sales: <span className="font-bold tabular-nums">{naira(detail.data.completedSales)}</span>
                  </div>
                  <VendorOrderCounts counts={detail.data.ordersByStatus} />
                </section>
                <section>
                  <h3 className={heading}>Profile</h3>
                  <DetailList rows={profileRows(detail.data.vendor)} />
                </section>
                <section>
                  <h3 className={heading}>Bank details</h3>
                  <VendorBank bank={detail.data.vendor} />
                </section>
              </div>
            )}
          </ListState>
        </div>
      </Sheet>
      {confirming && (
        <ConfirmSheet
          title={current.suspended ? `Unpause ${vendor.businessName}?` : `Pause ${vendor.businessName}?`}
          message={
            current.suspended
              ? 'The vendor can sign in again and their page returns to the marketplace if it is published.'
              : 'Their page disappears from the marketplace and they cannot take new orders until you unpause them.'
          }
          confirmLabel={current.suspended ? 'Unpause' : 'Pause vendor'}
          danger={!current.suspended}
          pending={pending}
          error={error}
          onConfirm={toggle}
          onClose={() => {
            clearError();
            setConfirming(false);
          }}
        />
      )}
    </>
  );
}
