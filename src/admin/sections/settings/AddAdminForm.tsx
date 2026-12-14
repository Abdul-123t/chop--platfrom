import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { formField } from '../../shared/fieldStyles';
import { adminSettingsApi } from '../../../services/api/adminSettings';
import { useAdminAction } from '../../hooks/useAdminAction';

interface AddAdminFormProps {
  onAdded: (email: string, temporaryPassword: string) => void;
}

export function AddAdminForm({ onAdded }: AddAdminFormProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const { run, pending, error, token } = useAdminAction();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    const result = await run(() => adminSettingsApi.addAdmin(token, email.trim(), name.trim()));
    if (!result) return;
    setEmail('');
    setName('');
    onAdded(result.admin.email, result.temporaryPassword);
  };

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <input
          type="email"
          aria-label="New admin email"
          placeholder="Email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`${formField} flex-1 basis-full sm:basis-[200px] min-w-0`}
        />
        <input
          aria-label="New admin name"
          placeholder="Name (optional)"
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={`${formField} flex-1 basis-full sm:basis-[160px] min-w-0`}
        />
        <Button type="submit" loading={pending} disabled={!valid} icon={<UserPlus className="w-3.5 h-3.5" aria-hidden="true" />}>
          Add admin
        </Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
    </form>
  );
}
