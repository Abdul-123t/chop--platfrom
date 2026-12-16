import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Field } from '../../../components/ui/Field';
import { Toggle } from '../../../components/ui/Toggle';
import { formField } from '../../shared/fieldStyles';
import { adminSettingsApi } from '../../../services/api/adminSettings';
import { useAdminAction } from '../../hooks/useAdminAction';
import type { SettingsResult } from '../../model/settings';
import { changedFields, toDraft, validateDraft, type SettingsDraft } from './settingsDraft';

interface PlatformSettingsFormProps {
  result: SettingsResult;
  saved: boolean;
  onSaved: (result: SettingsResult) => void;
}

export function PlatformSettingsForm({ result, saved, onSaved }: PlatformSettingsFormProps) {
  const { settings, paymentsConfigured } = result;
  const [draft, setDraft] = useState<SettingsDraft>(() => toDraft(settings));
  const [touched, setTouched] = useState(false);
  const { run, pending, error, token } = useAdminAction();
  const errors = validateDraft(draft);
  const changes = Object.keys(errors).length === 0 ? changedFields(draft, settings) : {};
  const dirty = Object.keys(changes).length > 0;

  const set = <K extends keyof SettingsDraft>(key: K, value: SettingsDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (Object.keys(errors).length > 0 || !dirty) return;
    const next = await run(() => adminSettingsApi.updateSettings(token, changes));
    if (next) onSaved({ ...result, ...next });
  };

  const show = (key: keyof SettingsDraft) => (touched ? errors[key] : undefined);

  return (
    <Card title="Platform settings">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Service fee (₦ per order)" htmlFor="set-fee" hint="Added to every order total." error={show('serviceFee')}>
            <input
              id="set-fee"
              inputMode="numeric"
              value={draft.serviceFee}
              onChange={(event) => set('serviceFee', event.target.value.replace(/[^\d]/g, ''))}
              className={formField}
            />
          </Field>
          <Field label="Commission (%)" htmlFor="set-commission" hint="Taken from online payouts to vendors." error={show('commissionPercent')}>
            <input
              id="set-commission"
              inputMode="decimal"
              value={draft.commissionPercent}
              onChange={(event) => set('commissionPercent', event.target.value.replace(/[^\d.]/g, ''))}
              className={formField}
            />
          </Field>
        </div>
        <div className="space-y-3 rounded-xl border border-[#0E0D0B]/[0.08] dark:border-white/[0.06] p-3">
          <Toggle
            label="Pay on delivery"
            description="Customers pay the vendor with cash or transfer on delivery or pickup."
            checked={draft.payOnDeliveryEnabled}
            onChange={(value) => set('payOnDeliveryEnabled', value)}
          />
          <Toggle
            label="Online payment"
            description={
              paymentsConfigured
                ? 'Customers can pay by card or transfer at checkout.'
                : 'Not available yet. Online payment still has to be set up with Flutterwave.'
            }
            checked={draft.onlinePaymentEnabled && paymentsConfigured}
            disabled={!paymentsConfigured}
            onChange={(value) => set('onlinePaymentEnabled', value)}
          />
          <Toggle
            label="Pause all ordering"
            description="Stops new orders across the marketplace. Use for emergencies or holidays."
            checked={draft.orderingPaused}
            onChange={(value) => set('orderingPaused', value)}
          />
        </div>
        {!draft.payOnDeliveryEnabled && !(draft.onlinePaymentEnabled && paymentsConfigured) && (
          <Alert tone="info">With both payment methods off, customers cannot check out.</Alert>
        )}
        <Field label="Announcement" htmlFor="set-announcement" hint={`Shown as a banner on the marketplace. ${draft.announcement.length}/200`} error={show('announcement')}>
          <textarea
            id="set-announcement"
            rows={2}
            maxLength={200}
            value={draft.announcement}
            onChange={(event) => set('announcement', event.target.value)}
            className={formField}
            placeholder="Leave empty for no banner"
          />
        </Field>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Support WhatsApp" htmlFor="set-whatsapp" error={show('supportWhatsapp')}>
            <input
              id="set-whatsapp"
              inputMode="tel"
              maxLength={20}
              value={draft.supportWhatsapp}
              onChange={(event) => set('supportWhatsapp', event.target.value)}
              className={formField}
              placeholder="e.g. 08012345678"
            />
          </Field>
          <Field label="Support email" htmlFor="set-email" error={show('supportEmail')}>
            <input
              id="set-email"
              type="email"
              value={draft.supportEmail}
              onChange={(event) => set('supportEmail', event.target.value)}
              className={formField}
              placeholder="help@example.com"
            />
          </Field>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        {saved && !dirty && <Alert tone="success">Settings saved. The marketplace picks them up within a few seconds.</Alert>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" disabled={!dirty || pending} onClick={() => setDraft(toDraft(settings))}>
            Discard
          </Button>
          <Button type="submit" loading={pending} disabled={!dirty} icon={<Save className="w-3.5 h-3.5" aria-hidden="true" />}>
            Save settings
          </Button>
        </div>
      </form>
    </Card>
  );
}
