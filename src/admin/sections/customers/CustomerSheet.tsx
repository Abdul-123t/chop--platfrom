import { useState } from 'react';
import { Ban, Receipt, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Sheet } from '../../../components/ui/Sheet';
import { navigate } from '../../../router/navigation';
import { adminOpsApi } from '../../../services/api/adminOps';
import { DetailList } from '../../components/DetailList';
import { useAdminAction } from '../../hooks/useAdminAction';
import type { AdminCustomer } from '../../model/customers';
import { sectionHref } from '../../sections';
import { ConfirmSheet } from '../../shared/ConfirmSheet';
import { CopyRow } from '../../shared/CopyRow';
import { whatsappLink } from '../../utils/contact';
import { formatDateTime } from '../../utils/format';
import { naira } from '../../utils/money';
import { CustomerBadges } from './customerColumns';

interface CustomerSheetProps {
  customer: AdminCustomer;
  onClose: () => void;
  onUpdated: (customer: AdminCustomer) => void;
}

export function CustomerSheet({ customer, onClose, onUpdated }: CustomerSheetProps) {
  const [confirming, setConfirming] = useState(false);
  const { run, pending, error, clearError, token } = useAdminAction();
  const name = customer.fullName || customer.displayName || 'this customer';

  const toggle = async () => {
    const result = await run(() => adminOpsApi.setCustomerSuspended(token, customer.id, !customer.suspended));
    if (!result) return;
    onUpdated({ ...customer, suspended: result.customer.suspended });
    setConfirming(false);
  };

  return (
    <>
      <Sheet
        title={customer.fullName || customer.displayName || 'Customer'}
        onClose={onClose}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            {customer.phone && (
              <Button
                variant="secondary"
                icon={<Receipt className="w-3.5 h-3.5" aria-hidden="true" />}
                onClick={() => navigate(sectionHref('orders', { q: customer.phone }))}
              >
                Orders
              </Button>
            )}
            <Button
              variant="secondary"
              icon={customer.suspended ? <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" /> : <Ban className="w-3.5 h-3.5" aria-hidden="true" />}
              onClick={() => setConfirming(true)}
            >
              {customer.suspended ? 'Unsuspend' : 'Suspend'}
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            <CustomerBadges customer={customer} />
          </div>
          <DetailList
            rows={[
              ['Name', customer.fullName],
              ['Username', customer.username ? `@${customer.username}` : ''],
              ['Email', customer.email ? <CopyRow key="email" value={customer.email} /> : ''],
              [
                'Phone',
                customer.phone ? (
                  <a key="phone" href={whatsappLink(customer.phone)} target="_blank" rel="noreferrer" className="text-[#E8772E] hover:underline">
                    {customer.phone}
                  </a>
                ) : (
                  ''
                ),
              ],
              ['Area', customer.preferredArea],
              ['Orders', customer.orderCount.toLocaleString()],
              ['Spent', naira(customer.totalSpent)],
              ['Last login', customer.lastLoginAt ? formatDateTime(customer.lastLoginAt) : 'Never'],
              ['Joined', formatDateTime(customer.createdAt)],
            ]}
          />
        </div>
      </Sheet>
      {confirming && (
        <ConfirmSheet
          title={customer.suspended ? `Unsuspend ${name}?` : `Suspend ${name}?`}
          message={
            customer.suspended
              ? 'They can sign in and place orders from their account again.'
              : 'They are signed out everywhere and cannot sign in until you unsuspend them.'
          }
          confirmLabel={customer.suspended ? 'Unsuspend' : 'Suspend'}
          danger={!customer.suspended}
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
