import React, { useState } from 'react';
import { MapPin, Plus, Trash2, WifiOff } from 'lucide-react';
import { SERVICE_LOCATIONS } from '../../lib/constants';
import { useStore } from '../../lib/store';
import { StatePanel } from '../common/StatePanel';
import { errorBox } from '../common/styles';
import { AddressForm } from './AddressForm';

export const AddressesTab: React.FC = () => {
  const { savedAddresses, addressesLoading, addressesError, saveAddress, deleteAddress, setDefaultAddress, selectedLocation } = useStore();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const run = (task: Promise<void>) => {
    setError('');
    task.catch((caught: unknown) => setError(caught instanceof Error ? caught.message : 'Could not update this address.'));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-[var(--chop-muted)]">Save hostels, halls and landmarks for faster checkout.</p>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className="py-1.5 px-3 rounded-full bg-[var(--chop-btn-primary-bg)] text-[var(--chop-btn-primary-text)] text-xs font-semibold flex items-center gap-1 hover:opacity-90 shrink-0">
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        )}
      </div>
      {error && <div className={errorBox}>{error}</div>}
      {adding && (
        <AddressForm
          isFirst={savedAddresses.length === 0}
          defaultArea={selectedLocation}
          onCancel={() => setAdding(false)}
          onSave={async (address) => {
            await saveAddress(address);
            setAdding(false);
          }}
        />
      )}
      {addressesLoading && savedAddresses.length === 0 ? (
        <StatePanel loading title="Loading addresses…" compact />
      ) : addressesError && savedAddresses.length === 0 ? (
        <StatePanel tone="error" icon={WifiOff} title="Could not load addresses" text={addressesError} compact />
      ) : savedAddresses.length === 0 && !adding ? (
        <StatePanel icon={MapPin} title="No saved addresses" text="Add one now and checkout fills it in for you." action={{ label: 'Add address', onClick: () => setAdding(true) }} compact />
      ) : (
        savedAddresses.map((address) => (
          <div key={address.id} className="p-3.5 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)] flex items-start justify-between gap-3 text-xs">
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-display font-bold text-sm text-[var(--chop-text)]">{address.label}</span>
                <span className="text-[10px] text-[var(--chop-accent)] bg-[var(--chop-accent)]/10 px-1.5 py-0.5 rounded font-semibold">{SERVICE_LOCATIONS[address.locationArea].name}</span>
                {address.isDefault && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[var(--chop-surface)] text-[var(--chop-text)]">Default</span>}
              </div>
              <p className="text-[var(--chop-text-body)] font-medium">{[address.hostelOrBuilding, address.street].filter(Boolean).join(', ')}</p>
              <p className="text-[11px] text-[var(--chop-muted)]">Landmark: {address.landmark}</p>
              {!address.isDefault && (
                <button type="button" onClick={() => run(setDefaultAddress(address.id))} className="text-[11px] font-semibold text-[#C45B3A] hover:underline">
                  Make default
                </button>
              )}
            </div>
            <button type="button" onClick={() => run(deleteAddress(address.id))} className="text-[var(--chop-muted)] hover:text-red-500 p-1 shrink-0" aria-label={`Delete ${address.label}`}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))
      )}
    </div>
  );
};
