import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { adminSettingsApi } from '../../../services/api/adminSettings';
import { useAdminAction } from '../../hooks/useAdminAction';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import type { AdminUser } from '../../model/settings';
import { ConfirmSheet } from '../../shared/ConfirmSheet';
import { ListState } from '../../shared/ListState';
import { RefreshButton } from '../../shared/RefreshButton';
import { AddAdminForm } from './AddAdminForm';
import { AdminUserRow } from './AdminUserRow';
import { TemporaryPassword } from './TemporaryPassword';

type Pending = { kind: 'reset' | 'remove'; admin: AdminUser };

function loadAdmins(token: string, signal: AbortSignal) {
  return Promise.all([adminSettingsApi.admins(token, signal), adminSettingsApi.me(token, signal)]).then(([list, me]) => ({
    admins: list.admins,
    me: me.email.toLowerCase(),
  }));
}

export function AdminUsersCard() {
  const admins = useAdminQuery(loadAdmins);
  const [secret, setSecret] = useState<{ email: string; password: string } | null>(null);
  const [confirm, setConfirm] = useState<Pending | null>(null);
  const { run, pending, error, clearError, token } = useAdminAction();
  const list = admins.data?.admins ?? [];

  const close = () => {
    clearError();
    setConfirm(null);
  };

  const proceed = async () => {
    if (!confirm) return;
    const { kind, admin } = confirm;
    if (kind === 'reset') {
      const result = await run(() => adminSettingsApi.resetAdmin(token, admin.id));
      if (!result) return;
      setSecret({ email: admin.email, password: result.temporaryPassword });
    } else {
      const result = await run(() => adminSettingsApi.removeAdmin(token, admin.id));
      if (!result) return;
      admins.reload();
    }
    close();
  };

  return (
    <Card title="Admin users" actions={<RefreshButton loading={admins.loading} onClick={admins.reload} />}>
      <div className="space-y-3">
        {secret && <TemporaryPassword email={secret.email} password={secret.password} onDone={() => setSecret(null)} />}
        <AddAdminForm
          onAdded={(email, password) => {
            setSecret({ email, password });
            admins.reload();
          }}
        />
        <ListState
          loading={admins.loading}
          error={admins.error}
          hasData={Boolean(admins.data)}
          isEmpty={list.length === 0}
          onRetry={admins.reload}
          loadingLabel="Loading admins…"
          empty={{ icon: ShieldCheck, title: 'No admins found', text: 'Add an admin above to give someone access.' }}
        >
          <ul className="divide-y divide-[#0E0D0B]/[0.06] dark:divide-white/[0.05]">
            {list.map((admin) => (
              <AdminUserRow
                key={admin.id}
                admin={admin}
                isSelf={admin.email.toLowerCase() === admins.data?.me}
                onReset={(target) => setConfirm({ kind: 'reset', admin: target })}
                onRemove={(target) => setConfirm({ kind: 'remove', admin: target })}
              />
            ))}
          </ul>
        </ListState>
      </div>
      {confirm && (
        <ConfirmSheet
          title={confirm.kind === 'reset' ? `Reset password for ${confirm.admin.email}?` : `Remove ${confirm.admin.email}?`}
          message={
            confirm.kind === 'reset'
              ? 'Their current password stops working. You get a new temporary password to share with them.'
              : 'They lose access to CHOP Admin immediately. You can add them again later.'
          }
          confirmLabel={confirm.kind === 'reset' ? 'Reset password' : 'Remove admin'}
          danger={confirm.kind === 'remove'}
          pending={pending}
          error={error}
          onConfirm={proceed}
          onClose={close}
        />
      )}
    </Card>
  );
}
