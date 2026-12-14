import { useState, type FormEvent } from 'react';
import { Card } from '../../../components/ui/Card';
import { Field } from '../../../components/ui/Field';
import { fieldClass, labelClass, mutedText } from '../../../components/ui/styles';
import { useProfileSaver } from '../../hooks/useProfileSaver';
import type { DeliveryArea, VendorProfile } from '../../types';
import { BUSINESS_TYPES, DELIVERY_AREAS } from '../../utils/businessTypes';
import { SaveRow } from './SaveRow';

interface DeliveryDraft {
  vendorType: string;
  deliveryAreas: DeliveryArea[];
  deliveryConditions: string;
  pickupInstructions: string;
}

function toDraft(vendor: VendorProfile): DeliveryDraft {
  return {
    vendorType: vendor.vendorType,
    deliveryAreas: DELIVERY_AREAS.map((area) => area.value).filter((value) => vendor.deliveryAreas.includes(value)),
    deliveryConditions: vendor.deliveryConditions,
    pickupInstructions: vendor.pickupInstructions,
  };
}

export function DeliverySection({ vendor }: { vendor: VendorProfile }) {
  const { save, pending, error, savedAt } = useProfileSaver();
  const [draft, setDraft] = useState<DeliveryDraft>(() => toDraft(vendor));
  const [baseline, setBaseline] = useState(() => JSON.stringify(toDraft(vendor)));
  const dirty = JSON.stringify(draft) !== baseline;
  const types: string[] = [...BUSINESS_TYPES];
  if (draft.vendorType && !types.includes(draft.vendorType)) types.unshift(draft.vendorType);

  const update = (patch: Partial<DeliveryDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const toggleArea = (area: DeliveryArea, on: boolean) =>
    update({
      deliveryAreas: DELIVERY_AREAS.map((entry) => entry.value).filter((value) =>
        value === area ? on : draft.deliveryAreas.includes(value)
      ),
    });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      vendorType: draft.vendorType.trim(),
      deliveryAreas: draft.deliveryAreas,
      deliveryConditions: draft.deliveryConditions.trim(),
      pickupInstructions: draft.pickupInstructions.trim(),
    };
    if (await save(next)) {
      setDraft(next);
      setBaseline(JSON.stringify(next));
    }
  };

  return (
    <Card title="Business type and delivery">
      <form onSubmit={submit} className="space-y-3">
        <Field label="Business type" htmlFor="delivery-type">
          <select
            id="delivery-type"
            value={draft.vendorType}
            onChange={(event) => update({ vendorType: event.target.value })}
            className={fieldClass}
          >
            <option value="">Not set</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>

        <fieldset>
          <legend className={labelClass}>Delivery areas</legend>
          <div className="flex flex-wrap gap-2">
            {DELIVERY_AREAS.map((area) => {
              const checked = draft.deliveryAreas.includes(area.value);
              return (
                <label
                  key={area.value}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-semibold cursor-pointer transition-colors ${
                    checked ? 'border-[#E8772E] bg-[#E8772E]/10' : 'border-[#0E0D0B]/15 dark:border-white/15'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => toggleArea(area.value, event.target.checked)}
                    className="accent-[#E8772E] w-4 h-4"
                  />
                  {area.label}
                </label>
              );
            })}
          </div>
          <p className={`mt-1 text-[12px] ${mutedText}`}>
            {draft.deliveryAreas.length === 0
              ? 'None ticked means you deliver anywhere customers order from.'
              : 'Customers outside these areas cannot choose delivery. Leave all unticked to deliver anywhere.'}
          </p>
        </fieldset>

        <Field label="Delivery conditions" htmlFor="delivery-conditions" hint="Optional. Shown on your page, e.g. Free delivery within Ijagun after 2 plates.">
          <textarea
            id="delivery-conditions"
            rows={2}
            maxLength={300}
            value={draft.deliveryConditions}
            onChange={(event) => update({ deliveryConditions: event.target.value })}
            className={`${fieldClass} resize-y`}
          />
        </Field>

        <Field label="Pickup instructions" htmlFor="delivery-pickup" hint="Optional. Where and how customers collect, e.g. Ask for Funke at the blue gate.">
          <textarea
            id="delivery-pickup"
            rows={2}
            maxLength={300}
            value={draft.pickupInstructions}
            onChange={(event) => update({ pickupInstructions: event.target.value })}
            className={`${fieldClass} resize-y`}
          />
        </Field>

        <SaveRow dirty={dirty} pending={pending} error={error} saved={savedAt !== null} />
      </form>
    </Card>
  );
}
