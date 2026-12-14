import { useState, type FormEvent } from 'react';
import { Card } from '../../../components/ui/Card';
import { Field } from '../../../components/ui/Field';
import { fieldClass } from '../../../components/ui/styles';
import { useProfileSaver } from '../../hooks/useProfileSaver';
import type { VendorProfile } from '../../types';
import { SaveRow } from '../profile/SaveRow';

interface BankDraft {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

function toDraft(vendor: VendorProfile): BankDraft {
  return { bankName: vendor.bankName, accountNumber: vendor.accountNumber, accountName: vendor.accountName };
}

function problems(draft: BankDraft): Partial<Record<keyof BankDraft, string>> {
  const anyFilled = Boolean(draft.bankName.trim() || draft.accountNumber || draft.accountName.trim());
  if (!anyFilled) return {};
  return {
    ...(draft.bankName.trim() ? {} : { bankName: 'Enter your bank name.' }),
    ...(/^\d{10}$/.test(draft.accountNumber) ? {} : { accountNumber: 'Account number must be 10 digits.' }),
    ...(draft.accountName.trim() ? {} : { accountName: 'Enter the name on the account.' }),
  };
}

export function BankDetailsCard({ vendor }: { vendor: VendorProfile }) {
  const { save, pending, error, savedAt } = useProfileSaver();
  const [draft, setDraft] = useState<BankDraft>(() => toDraft(vendor));
  const [baseline, setBaseline] = useState(() => JSON.stringify(toDraft(vendor)));
  const [attempted, setAttempted] = useState(false);
  const dirty = JSON.stringify(draft) !== baseline;
  const errors = attempted ? problems(draft) : {};

  const update = (patch: Partial<BankDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setAttempted(true);
    if (Object.keys(problems(draft)).length > 0) return;
    const next = { bankName: draft.bankName.trim(), accountNumber: draft.accountNumber, accountName: draft.accountName.trim() };
    if (await save(next)) {
      setDraft(next);
      setBaseline(JSON.stringify(next));
      setAttempted(false);
    }
  };

  return (
    <Card title="Bank details">
      <form onSubmit={submit} className="space-y-3" noValidate>
        <Field label="Bank name" htmlFor="bank-name" error={errors.bankName}>
          <input
            id="bank-name"
            maxLength={80}
            value={draft.bankName}
            onChange={(event) => update({ bankName: event.target.value })}
            placeholder="GTBank"
            autoComplete="off"
            className={fieldClass}
          />
        </Field>
        <Field label="Account number" htmlFor="bank-number" error={errors.accountNumber} hint="10-digit NUBAN.">
          <input
            id="bank-number"
            inputMode="numeric"
            value={draft.accountNumber}
            onChange={(event) => update({ accountNumber: event.target.value.replace(/[^\d]/g, '').slice(0, 10) })}
            placeholder="0123456789"
            autoComplete="off"
            className={`${fieldClass} tabular-nums tracking-wide`}
          />
        </Field>
        <Field label="Account name" htmlFor="bank-account-name" error={errors.accountName} hint="Exactly as your bank shows it.">
          <input
            id="bank-account-name"
            maxLength={120}
            value={draft.accountName}
            onChange={(event) => update({ accountName: event.target.value })}
            autoComplete="off"
            className={fieldClass}
          />
        </Field>
        <SaveRow dirty={dirty} pending={pending} error={error} saved={savedAt !== null} />
      </form>
    </Card>
  );
}
