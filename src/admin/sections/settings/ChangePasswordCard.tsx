import { useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { mutedText } from '../../../components/ui/styles';
import { adminSettingsApi } from '../../../services/api/adminSettings';
import { useAdminAction } from '../../hooks/useAdminAction';
import { formField } from '../../shared/fieldStyles';

function strongEnough(value: string): boolean {
  return value.length >= 10 && /[a-z]/i.test(value) && /\d/.test(value);
}

export function ChangePasswordCard() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [problem, setProblem] = useState('');
  const { run, pending, error, clearError, token } = useAdminAction();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setDone(false);
    clearError();
    if (!strongEnough(next)) return setProblem('Use at least 10 characters with letters and a number.');
    if (next !== confirm) return setProblem('The new passwords do not match.');
    setProblem('');
    const result = await run(() => adminSettingsApi.changePassword(token, current, next));
    if (!result) return;
    setCurrent('');
    setNext('');
    setConfirm('');
    setDone(true);
  };

  return (
    <Card title="Your password">
      <form onSubmit={submit} className="space-y-2">
        <p className={`text-[13px] ${mutedText}`}>
          Change the password you sign in with. Use at least 10 characters with letters and a number.
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            type="password"
            autoComplete="current-password"
            aria-label="Current password"
            placeholder="Current password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            className={formField}
          />
          <input
            type="password"
            autoComplete="new-password"
            aria-label="New password"
            placeholder="New password"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            className={formField}
          />
          <input
            type="password"
            autoComplete="new-password"
            aria-label="Repeat new password"
            placeholder="Repeat new password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className={formField}
          />
        </div>
        {(problem || error) && <Alert tone="error">{problem || error}</Alert>}
        {done && <Alert tone="success">Password changed. Use the new one next time you sign in.</Alert>}
        <Button type="submit" loading={pending} disabled={!current || !next || !confirm} icon={<KeyRound className="w-3.5 h-3.5" aria-hidden="true" />}>
          Change password
        </Button>
      </form>
    </Card>
  );
}
