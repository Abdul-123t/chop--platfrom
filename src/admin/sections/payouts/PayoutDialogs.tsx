import type { Payout, PayoutDue } from '../../model/payouts';
import { ConfirmSheet } from '../../shared/ConfirmSheet';
import { naira } from '../../utils/money';

export type PayoutDialog = { kind: 'create'; due: PayoutDue } | { kind: 'paid'; payout: Payout };

interface PayoutDialogsProps {
  dialog: PayoutDialog;
  pending: boolean;
  error: string | null;
  onCreate: (vendorId: string, note: string) => void;
  onMarkPaid: (id: string, reference: string) => void;
  onClose: () => void;
}

export function PayoutDialogs({ dialog, pending, error, onCreate, onMarkPaid, onClose }: PayoutDialogsProps) {
  if (dialog.kind === 'create') {
    const { due } = dialog;
    return (
      <ConfirmSheet
        title={`Create payout for ${due.vendorName}?`}
        message={
          <>
            Bundles {due.orderCount} paid online orders: gross {naira(due.gross)}, commission {naira(due.commission)},{' '}
            <strong>net {naira(due.net)}</strong> to send.
            {!due.bankReady && ' This vendor has not added bank details yet.'}
          </>
        }
        confirmLabel="Create payout"
        input={{ label: 'Note (optional)', placeholder: 'e.g. Week 12 settlement' }}
        pending={pending}
        error={error}
        onConfirm={(note) => onCreate(due.vendorId, note)}
        onClose={onClose}
      />
    );
  }
  const { payout } = dialog;
  return (
    <ConfirmSheet
      title={`Mark ${naira(payout.net)} as paid?`}
      message={`Confirm you transferred ${naira(payout.net)} to ${payout.vendorName}${
        payout.bank.accountNumber ? ` (${payout.bank.bankName} ${payout.bank.accountNumber})` : ''
      }. The vendor sees this in their dashboard.`}
      confirmLabel="Mark paid"
      input={{ label: 'Transfer reference', placeholder: 'Bank transfer reference', minLength: 2 }}
      pending={pending}
      error={error}
      onConfirm={(reference) => onMarkPaid(payout.id, reference)}
      onClose={onClose}
    />
  );
}
