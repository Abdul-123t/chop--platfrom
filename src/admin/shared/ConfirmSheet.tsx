import { useState, type ReactNode } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Sheet } from '../../components/ui/Sheet';
import { labelClass } from '../../components/ui/styles';
import { compactField } from './fieldStyles';

interface ConfirmInput {
  label: string;
  placeholder?: string;
  minLength?: number;
  multiline?: boolean;
}

interface ConfirmSheetProps {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  input?: ConfirmInput;
  pending: boolean;
  error: string | null;
  onConfirm: (value: string) => void;
  onClose: () => void;
}

export function ConfirmSheet({ title, message, confirmLabel, danger, input, pending, error, onConfirm, onClose }: ConfirmSheetProps) {
  const [value, setValue] = useState('');
  const tooShort = Boolean(input?.minLength && value.trim().length < input.minLength);

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            Back
          </Button>
          <Button
            onClick={() => onConfirm(value.trim())}
            loading={pending}
            disabled={tooShort}
            className={danger ? 'bg-[#DC2626]! hover:bg-[#B91C1C]! text-white!' : ''}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="space-y-3 text-[13px]">
        <div>{message}</div>
        {input && (
          <div>
            <label htmlFor="confirm-input" className={labelClass}>
              {input.label}
            </label>
            {input.multiline ? (
              <textarea
                id="confirm-input"
                rows={3}
                value={value}
                placeholder={input.placeholder}
                onChange={(event) => setValue(event.target.value)}
                className={compactField}
              />
            ) : (
              <input
                id="confirm-input"
                value={value}
                placeholder={input.placeholder}
                onChange={(event) => setValue(event.target.value)}
                className={compactField}
              />
            )}
          </div>
        )}
        {error && <Alert tone="error">{error}</Alert>}
      </div>
    </Sheet>
  );
}
