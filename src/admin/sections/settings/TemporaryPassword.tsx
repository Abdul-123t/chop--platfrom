import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { CopyButton } from '../../shared/CopyButton';

interface TemporaryPasswordProps {
  email: string;
  password: string;
  onDone: () => void;
}

export function TemporaryPassword({ email, password, onDone }: TemporaryPasswordProps) {
  return (
    <Alert tone="info">
      <div className="space-y-1.5">
        <div>
          Temporary password for <strong className="break-all">{email}</strong>. It is shown once, so copy it now and share it privately.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-white/80 dark:bg-[#0E0D0B]/70 px-2 py-1 text-[13px] font-bold tracking-wide text-[#0E0D0B] dark:text-[#F7F1E8] break-all">
            {password}
          </code>
          <CopyButton value={password} label="Copy password" />
          <Button variant="ghost" className="ml-auto py-1" onClick={onDone}>
            Done
          </Button>
        </div>
      </div>
    </Alert>
  );
}
