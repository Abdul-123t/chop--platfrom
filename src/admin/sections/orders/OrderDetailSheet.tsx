import { useState } from 'react';
import { Ban, ExternalLink, Undo2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Sheet } from '../../../components/ui/Sheet';
import { mutedText } from '../../../components/ui/styles';
import { adminOpsApi } from '../../../services/api/adminOps';
import { DetailList } from '../../components/DetailList';
import { useAdminAction } from '../../hooks/useAdminAction';
import type { AdminOrder, OrderAction } from '../../model/orders';
import { OrderStatusBadge, PaymentBadge } from './OrderBadges';
import { OrderActionDialog, type OrderActionKind } from './OrderActionDialog';
import { OrderLines } from './OrderLines';
import { isClosedOrder } from './orderMeta';
import { customerRows, orderMetaRows } from './orderRows';

interface OrderDetailSheetProps {
  order: AdminOrder;
  onClose: () => void;
  onUpdated: (order: AdminOrder) => void;
}

const heading = `text-[11px] font-bold uppercase tracking-wide mb-1.5 ${mutedText}`;

export function OrderDetailSheet({ order, onClose, onUpdated }: OrderDetailSheetProps) {
  const [dialog, setDialog] = useState<OrderActionKind | null>(null);
  const { run, pending, error, clearError, token } = useAdminAction();
  const canCancel = !isClosedOrder(order.status);
  const canRefund = order.paymentStatus === 'PAID';

  const submit = async (action: OrderAction) => {
    const result = await run(() => adminOpsApi.actOnOrder(token, order.id, action));
    if (!result) return;
    onUpdated(result.order);
    setDialog(null);
  };

  return (
    <>
      <Sheet
        title={`Order ${order.code}`}
        onClose={onClose}
        footer={
          <div className="flex flex-wrap justify-between gap-2">
            <a
              href={`/order/${encodeURIComponent(order.id)}`}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1 text-[12px] font-semibold hover:text-[#E8772E] ${mutedText}`}
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Tracking page
            </a>
            <div className="flex flex-wrap gap-2">
              {canRefund && (
                <Button variant="secondary" icon={<Undo2 className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => setDialog('refund')}>
                  Refund
                </Button>
              )}
              {canCancel && (
                <Button variant="secondary" icon={<Ban className="w-3.5 h-3.5" aria-hidden="true" />} onClick={() => setDialog('cancel')}>
                  Cancel order
                </Button>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <OrderStatusBadge order={order} />
            <PaymentBadge order={order} />
          </div>
          <section>
            <h3 className={heading}>Items</h3>
            <OrderLines order={order} />
          </section>
          <section>
            <h3 className={heading}>Customer</h3>
            <DetailList rows={customerRows(order)} />
          </section>
          <section>
            <h3 className={heading}>Order</h3>
            <DetailList rows={orderMetaRows(order)} />
          </section>
        </div>
      </Sheet>
      {dialog && (
        <OrderActionDialog
          kind={dialog}
          order={order}
          pending={pending}
          error={error}
          onSubmit={submit}
          onClose={() => {
            clearError();
            setDialog(null);
          }}
        />
      )}
    </>
  );
}
