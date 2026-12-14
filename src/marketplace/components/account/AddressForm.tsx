import React, { useState } from 'react';
import type { CustomerAddress, LocationArea } from '../../types';
import { errorBox, inputClass, labelClass, primaryButton, secondaryButton } from '../common/styles';

interface Props {
  isFirst: boolean;
  defaultArea: LocationArea;
  onSave: (address: Omit<CustomerAddress, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export const AddressForm: React.FC<Props> = ({ isFirst, defaultArea, onSave, onCancel }) => {
  const [label, setLabel] = useState('Hostel / Room');
  const [area, setArea] = useState<LocationArea>(defaultArea);
  const [street, setStreet] = useState('');
  const [building, setBuilding] = useState('');
  const [landmark, setLandmark] = useState('');
  const [directions, setDirections] = useState('');
  const [makeDefault, setMakeDefault] = useState(isFirst);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (street.trim().length < 2 || landmark.trim().length < 2) {
      setError('Add the street and a landmark the rider can find.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave({
        label: label.trim() || 'Address',
        locationArea: area,
        street: street.trim(),
        hostelOrBuilding: building.trim() || undefined,
        landmark: landmark.trim(),
        directions: directions.trim() || undefined,
        isDefault: makeDefault,
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this address.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="p-4 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] space-y-2.5" noValidate>
      <h4 className="font-display text-xs font-bold text-[var(--chop-text)]">New Delivery Address</h4>
      {error && <div className={errorBox}>{error}</div>}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className={labelClass} htmlFor="address-label">
            Label
          </label>
          <input id="address-label" maxLength={40} value={label} onChange={(e) => setLabel(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass} htmlFor="address-area">
            Service Area
          </label>
          <select id="address-area" value={area} onChange={(e) => setArea(e.target.value as LocationArea)} className={inputClass}>
            <option value="ijebu-ode">Ijebu Ode</option>
            <option value="ijagun">Ijagun</option>
          </select>
        </div>
      </div>
      <div>
        <label className={labelClass} htmlFor="address-street">
          Street / Area <span className="text-[var(--chop-accent)]">*</span>
        </label>
        <input id="address-street" maxLength={160} value={street} onChange={(e) => setStreet(e.target.value)} placeholder="e.g. 8 New Road" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="address-building">
          Hostel / Estate
        </label>
        <input id="address-building" maxLength={120} value={building} onChange={(e) => setBuilding(e.target.value)} placeholder="e.g. Excellence Hostel, Block B" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="address-landmark">
          Landmark <span className="text-[var(--chop-accent)]">*</span>
        </label>
        <input id="address-landmark" maxLength={160} value={landmark} onChange={(e) => setLandmark(e.target.value)} placeholder="e.g. Opposite the filling station" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="address-directions">
          Directions
        </label>
        <input id="address-directions" maxLength={300} value={directions} onChange={(e) => setDirections(e.target.value)} placeholder="Optional" className={inputClass} />
      </div>
      <label className="flex items-center gap-2 text-[11px] text-[var(--chop-text-body)]">
        <input type="checkbox" checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} className="accent-[#C45B3A]" />
        Use as my default address
      </label>
      <div className="flex gap-2 pt-1">
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? 'Saving…' : 'Save Address'}
        </button>
        <button type="button" onClick={onCancel} className={secondaryButton}>
          Cancel
        </button>
      </div>
    </form>
  );
};
