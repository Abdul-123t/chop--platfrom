import { mutedText } from '../../../components/ui/styles';
import type { BankDetails } from '../../model/payouts';
import { CopyButton } from '../../shared/CopyButton';

export function BankCell({ bank }: { bank: BankDetails }) {
  if (!bank.accountNumber) return <span className={mutedText}>No bank details</span>;
  return (
    <div className="text-[12px] min-w-0">
      <div className="flex flex-wrap items-center gap-1">
        <span className="font-semibold tabular-nums">{bank.accountNumber}</span>
        <CopyButton value={bank.accountNumber} />
      </div>
      <div className={mutedText}>
        {bank.bankName} · {bank.accountName}
      </div>
    </div>
  );
}
