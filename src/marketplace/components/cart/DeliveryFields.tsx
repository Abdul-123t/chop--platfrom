import React from 'react';
import type { CustomerAddress } from '../../types';
import { inputClass, labelClass } from '../common/styles';

interface Props {
  street: string;
  building: string;
  landmark: string;
  directions: string;
  onStreet: (value: string) => void;
  onBuilding: (value: string) => void;
  onLandmark: (value: string) => void;
  onDirections: (value: string) => void;
  addresses: CustomerAddress[];
  onUseAddress: (address: CustomerAddress) => void;
}

export const DeliveryFields: React.FC<Props> = ({ street, building, landmark, directions, onStreet, onBuilding, onLandmark, onDirections, addresses, onUseAddress }) => (
  <div className="space-y-2.5">
    {addresses.length > 0 && (
      <div className="space-y-1">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--chop-muted)]">Use Saved Address</span>
        <div className="flex flex-wrap gap-1.5">
          {addresses.map((address) => (
            <button
              key={address.id}
              type="button"
              onClick={() => onUseAddress(address)}
              className="px-2.5 py-1 rounded-lg bg-[var(--chop-card)] border border-[var(--chop-border)] text-[11px] font-medium text-[var(--chop-text)] hover:border-[var(--chop-text)]"
            >
              {address.label}
            </button>
          ))}
        </div>
      </div>
    )}
    <div className="space-y-2.5 p-3 rounded-2xl bg-[var(--chop-card)] border border-[var(--chop-border)]">
      <div>
        <label className={labelClass} htmlFor="checkout-street">
          Street Address / Building <span className="text-[var(--chop-accent)]">*</span>
        </label>
        <input id="checkout-street" value={street} onChange={(e) => onStreet(e.target.value)} placeholder="e.g. 14 Folagbade Street" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="checkout-building">
          Hostel / Estate / Room
        </label>
        <input id="checkout-building" value={building} onChange={(e) => onBuilding(e.target.value)} placeholder="e.g. Harmony Villa, Room 12" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="checkout-landmark">
          Recognisable Landmark <span className="text-[var(--chop-accent)]">*</span>
        </label>
        <input id="checkout-landmark" value={landmark} onChange={(e) => onLandmark(e.target.value)} placeholder="e.g. Near TASUED main gate" className={inputClass} />
      </div>
      <div>
        <label className={labelClass} htmlFor="checkout-directions">
          Directions for the rider
        </label>
        <input id="checkout-directions" value={directions} onChange={(e) => onDirections(e.target.value)} placeholder="Optional" className={inputClass} />
      </div>
    </div>
  </div>
);
