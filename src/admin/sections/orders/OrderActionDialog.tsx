import type { AdminOrder, OrderAction } from '../../model/orders';
import { ConfirmSheet } from '../../shared/ConfirmSheet';
import { naira } from '../../utils/money';

export type OrderActionKind = OrderAction['action'];

interface OrderActionDialogProps {
  kind: OrderActionKind;
  order: AdminOrder;
  pending: boolean;
  error: string | null;
  onSubmit: (action: OrderAction) => void;
  onClose: () => void;
}

export function OrderActionDialog({ kind, order, pending, error, onSubmit, onClose }: OrderActionDialogProps) {
  if (kind === 'cancel') {
    return (
      <ConfirmSheet
        title={`Cancel ${order.code}?`}
        message="The vendor and customer will see the order as cancelled by CHOP. This cannot be undone."
        confirmLabel="Cancel order"
        danger
        input={{ label: 'Reason (shown to the customer)', placeholder: 'e.g. Vendor closed early', minLength: 3 }}
        pending={pending}
        error={error}
        onConfirm={(reason) => onSubmit({ action: 'cancel', reason })}
        onClose={onClose}
      />
    );
  }
  return (
    <ConfirmSheet
      title={`Refund ${order.code}?`}
      message={
        order.paymentMethod === 'ONLINE'
          ? `${naira(order.total)} will be refunded through the payment provider when possible, otherwise it is recorded as a manual refund. Open orders are also cancelled.`
          : `This records a manual refund of ${naira(order.total)}. Send the money back yourself. Open orders are also cancelled.`
      }
      confirmLabel="Refund"
      danger
      input={{ label: 'Note (optional)', placeholder: 'e.g. Transfer ref 12345' }}
      pending={pending}
      error={error}
      onConfirm={(note) => onSubmit({ action: 'refund', ...(note ? { note } : {}) })}
      onClose={onClose}
    />
  );
}
