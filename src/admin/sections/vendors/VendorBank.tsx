import { DetailList } from '../../components/DetailList';
import { CopyRow } from '../../shared/CopyRow';
import type { BankDetails } from '../../model/payouts';
import { mutedText } from '../../../components/ui/styles';

export function VendorBank({ bank }: { bank: BankDetails }) {
  if (!bank.bankName && !bank.accountNumber && !bank.accountName) {
    return <div className={`text-[13px] ${mutedText}`}>No bank details yet. The vendor adds them in their dashboard.</div>;
  }
  return (
    <DetailList
      rows={[
        ['Bank', bank.bankName],
        ['Account no.', <CopyRow key="number" value={bank.accountNumber} />],
        ['Account name', bank.accountName],
      ]}
    />
  );
}
