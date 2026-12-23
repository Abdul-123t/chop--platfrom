import { useState } from 'react';
import { Settings } from 'lucide-react';
import { adminSettingsApi } from '../../../services/api/adminSettings';
import { useAdminQuery } from '../../hooks/useAdminQuery';
import { ListState } from '../../shared/ListState';
import { AdminUsersCard } from './AdminUsersCard';
import { ChangePasswordCard } from './ChangePasswordCard';
import { PlatformSettingsForm } from './PlatformSettingsForm';

function loadSettings(token: string, signal: AbortSignal) {
  return adminSettingsApi.settings(token, signal);
}

export function SettingsSection() {
  const settings = useAdminQuery(loadSettings, 'settings');
  const [saved, setSaved] = useState(false);

  return (
    <>
      <ListState
        loading={settings.loading}
        error={settings.error}
        hasData={Boolean(settings.data)}
        isEmpty={false}
        onRetry={settings.reload}
        loadingLabel="Loading settings…"
        empty={{ icon: Settings, title: '', text: '' }}
      >
        {settings.data && (
          <PlatformSettingsForm
            key={JSON.stringify(settings.data.settings)}
            result={settings.data}
            saved={saved}
            onSaved={(next) => {
              setSaved(true);
              settings.setData(next);
            }}
          />
        )}
      </ListState>
      <ChangePasswordCard />
      <AdminUsersCard />
    </>
  );
}
