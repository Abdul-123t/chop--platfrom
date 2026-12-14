import type { LiveEvent, LiveEventType } from '../../services/api/events';

export type VendorEventType = LiveEventType;

export function isVendorEvent(event: LiveEvent, type: VendorEventType): boolean {
  return event.type === type;
}
